<?php

declare(strict_types=1);

namespace App\UI\Http\Controller\Upload;

use Symfony\Component\DependencyInjection\Attribute\Autowire;
use Symfony\Component\HttpFoundation\File\Exception\FileException;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpKernel\Exception\BadRequestHttpException;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\String\Slugger\SluggerInterface;

final class UploadController
{
    private readonly string $uploadDir;

    public function __construct(
        private readonly SluggerInterface $slugger,
        #[Autowire('%kernel.project_dir%')]
        string $projectDir,
    ) {
        $this->uploadDir = $projectDir . '/public/uploads/perfumes';
    }

    #[Route('/api/upload/image', name: 'api_upload_image', methods: ['POST'])]
    public function uploadImage(Request $request): JsonResponse
    {
        $file = $request->files->get('image');

        if (!$file) {
            throw new BadRequestHttpException('No file uploaded.');
        }

        $allowedMimeTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
        $mimeType = $file->getMimeType();

        if (!in_array($mimeType, $allowedMimeTypes, true)) {
            throw new BadRequestHttpException('Invalid file type. Only images are allowed.');
        }

        $maxSize = 5 * 1024 * 1024; // 5MB
        if ($file->getSize() > $maxSize) {
            throw new BadRequestHttpException('File too large. Maximum size is 5MB.');
        }

        $originalFilename = pathinfo($file->getClientOriginalName(), PATHINFO_FILENAME);
        $safeFilename = $this->slugger->slug($originalFilename);
        $newFilename = $safeFilename . '-' . uniqid() . '.' . $file->guessExtension();

        if (!is_dir($this->uploadDir)) {
            mkdir($this->uploadDir, 0755, true);
        }

        try {
            $file->move($this->uploadDir, $newFilename);
        } catch (FileException $e) {
            throw new BadRequestHttpException('Failed to upload file.');
        }

        return new JsonResponse([
            'url' => '/uploads/perfumes/' . $newFilename,
        ]);
    }
}
