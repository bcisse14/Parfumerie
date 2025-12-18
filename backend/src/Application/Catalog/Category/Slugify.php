<?php

declare(strict_types=1);

namespace App\Application\Catalog\Category;

final class Slugify
{
    public static function fromName(string $name): string
    {
        $name = trim($name);
        $name = mb_strtolower($name);
        $name = preg_replace('~[^a-z0-9]+~u', '-', $name) ?? '';
        $name = trim($name, '-');

        return $name !== '' ? $name : 'category';
    }
}
