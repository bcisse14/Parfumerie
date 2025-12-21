<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20251220123000 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Add Stripe payment fields to orders.';
    }

    public function up(Schema $schema): void
    {
        $table = $schema->getTable('orders');

        if (!$table->hasColumn('stripe_checkout_session_id')) {
            $this->addSql('ALTER TABLE orders ADD stripe_checkout_session_id VARCHAR(255) DEFAULT NULL');
        }
        if (!$table->hasColumn('stripe_payment_intent_id')) {
            $this->addSql('ALTER TABLE orders ADD stripe_payment_intent_id VARCHAR(255) DEFAULT NULL');
        }
        if (!$table->hasColumn('paid_at')) {
            $this->addSql("ALTER TABLE orders ADD paid_at DATETIME DEFAULT NULL COMMENT '(DC2Type:datetime_immutable)'");
        }
    }

    public function down(Schema $schema): void
    {
        $table = $schema->getTable('orders');

        if ($table->hasColumn('stripe_checkout_session_id')) {
            $this->addSql('ALTER TABLE orders DROP stripe_checkout_session_id');
        }
        if ($table->hasColumn('stripe_payment_intent_id')) {
            $this->addSql('ALTER TABLE orders DROP stripe_payment_intent_id');
        }
        if ($table->hasColumn('paid_at')) {
            $this->addSql('ALTER TABLE orders DROP paid_at');
        }
    }
}
