<?php

declare(strict_types=1);

namespace App\UI\Http\Controller\Webhook;

use App\Domain\Catalog\Perfume\PerfumeId;
use App\Domain\Catalog\Perfume\PerfumeRepository;
use App\Domain\Catalog\Perfume\PerfumeVariantId;
use App\Domain\Catalog\Perfume\PerfumeVariantRepository;
use App\Domain\Checkout\Order\OrderId;
use App\Domain\Checkout\Order\OrderRepository;
use App\Domain\Checkout\Order\OrderStatus;
use App\Domain\Shared\Id\Uuid;
use Stripe\Webhook;
use Stripe\Exception\SignatureVerificationException;
use Symfony\Component\DependencyInjection\Attribute\Autowire;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;

final class StripeWebhookController
{
    public function __construct(
        private readonly OrderRepository $orderRepository,
        private readonly PerfumeRepository $perfumeRepository,
        private readonly PerfumeVariantRepository $variantRepository,
        #[Autowire('%env(STRIPE_WEBHOOK_SECRET)%')]
        private readonly string $webhookSecret,
    ) {
    }

    #[Route('/api/webhooks/stripe', name: 'api_webhook_stripe', methods: ['POST'])]
    public function handle(Request $request): Response
    {
        if (trim($this->webhookSecret) === '') {
            return new Response('Stripe webhook is not configured.', 500);
        }

        $payload = (string) $request->getContent();
        $sigHeader = (string) ($request->headers->get('stripe-signature') ?? '');

        try {
            $event = Webhook::constructEvent($payload, $sigHeader, $this->webhookSecret);
        } catch (SignatureVerificationException) {
            return new Response('Invalid signature.', 400);
        } catch (\UnexpectedValueException) {
            return new Response('Invalid payload.', 400);
        }

        $type = (string) $event->type;

        if ($type === 'checkout.session.completed') {
            /** @var object $session */
            $session = $event->data->object;
            $orderId = null;

            if (isset($session->metadata) && is_object($session->metadata) && isset($session->metadata->order_id)) {
                $orderId = (string) $session->metadata->order_id;
            } elseif (isset($session->client_reference_id)) {
                $orderId = (string) $session->client_reference_id;
            }

            if ($orderId) {
                $this->markOrderPaid(
                    orderId: $orderId,
                    sessionId: isset($session->id) ? (string) $session->id : null,
                    paymentIntentId: isset($session->payment_intent) ? (string) $session->payment_intent : null,
                );
            }

            return new Response('ok', 200);
        }

        if ($type === 'payment_intent.succeeded') {
            /** @var object $pi */
            $pi = $event->data->object;

            $orderId = null;
            if (isset($pi->metadata) && is_object($pi->metadata) && isset($pi->metadata->order_id)) {
                $orderId = (string) $pi->metadata->order_id;
            }

            if ($orderId) {
                $this->markOrderPaid(
                    orderId: $orderId,
                    sessionId: null,
                    paymentIntentId: isset($pi->id) ? (string) $pi->id : null,
                );
            }

            return new Response('ok', 200);
        }

        if ($type === 'payment_intent.canceled') {
            /** @var object $pi */
            $pi = $event->data->object;

            $orderId = null;
            if (isset($pi->metadata) && is_object($pi->metadata) && isset($pi->metadata->order_id)) {
                $orderId = (string) $pi->metadata->order_id;
            }

            if ($orderId) {
                $this->cancelOrderAndRestock($orderId);
            }

            return new Response('ok', 200);
        }

        if ($type === 'checkout.session.expired') {
            /** @var object $session */
            $session = $event->data->object;
            $orderId = null;

            if (isset($session->metadata) && is_object($session->metadata) && isset($session->metadata->order_id)) {
                $orderId = (string) $session->metadata->order_id;
            } elseif (isset($session->client_reference_id)) {
                $orderId = (string) $session->client_reference_id;
            }

            if ($orderId) {
                $this->cancelOrderAndRestock($orderId);
            }

            return new Response('ok', 200);
        }

        return new Response('ignored', 200);
    }

    private function markOrderPaid(string $orderId, ?string $sessionId, ?string $paymentIntentId): void
    {
        try {
            $id = OrderId::fromUuid(Uuid::fromString($orderId));
        } catch (\Throwable) {
            return;
        }

        $order = $this->orderRepository->findById($id);
        if (!$order) {
            return;
        }

        if ($order->status === OrderStatus::Paid) {
            return;
        }

        $order->status = OrderStatus::Paid;
        $order->stripeCheckoutSessionId = $sessionId ?: $order->stripeCheckoutSessionId;
        $order->stripePaymentIntentId = $paymentIntentId ?: $order->stripePaymentIntentId;
        $order->paidAt = new \DateTimeImmutable();
        $order->updatedAt = new \DateTimeImmutable();

        $this->orderRepository->save($order);
    }

    private function cancelOrderAndRestock(string $orderId): void
    {
        try {
            $id = OrderId::fromUuid(Uuid::fromString($orderId));
        } catch (\Throwable) {
            return;
        }

        $order = $this->orderRepository->findById($id);
        if (!$order) {
            return;
        }

        if ($order->status === OrderStatus::Paid || $order->status === OrderStatus::Cancelled) {
            return;
        }

        foreach ($order->items as $item) {
            $qty = $item->quantity;

            if ($item->variantId !== null) {
                try {
                    $variantId = PerfumeVariantId::fromUuid(Uuid::fromString($item->variantId));
                } catch (\Throwable) {
                    continue;
                }
                $variant = $this->variantRepository->findById($variantId);
                if ($variant) {
                    $variant->stockQuantity += $qty;
                    $this->variantRepository->save($variant);
                }
                continue;
            }

            try {
                $perfumeId = PerfumeId::fromUuid(Uuid::fromString($item->perfumeId));
            } catch (\Throwable) {
                continue;
            }

            $perfume = $this->perfumeRepository->findById($perfumeId);
            if ($perfume) {
                $perfume->stockQuantity += $qty;
                $this->perfumeRepository->save($perfume);
            }
        }

        $order->status = OrderStatus::Cancelled;
        $order->updatedAt = new \DateTimeImmutable();
        $this->orderRepository->save($order);
    }
}
