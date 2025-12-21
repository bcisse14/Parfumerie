<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20251219103000 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Create orders table for checkout';
    }

    public function up(Schema $schema): void
    {
        $this->addSql('CREATE TABLE orders (id VARCHAR(36) NOT NULL, status VARCHAR(20) NOT NULL, customer_email VARCHAR(255) NOT NULL, customer_name VARCHAR(255) NOT NULL, customer_phone VARCHAR(30) DEFAULT NULL, shipping_address JSON NOT NULL, items JSON NOT NULL, subtotal_cents INT NOT NULL, shipping_cents INT NOT NULL, total_cents INT NOT NULL, tracking_number VARCHAR(64) DEFAULT NULL, created_at DATETIME NOT NULL COMMENT "(DC2Type:datetime_immutable)", updated_at DATETIME NOT NULL COMMENT "(DC2Type:datetime_immutable)", PRIMARY KEY(id)) DEFAULT CHARACTER SET utf8mb4 COLLATE `utf8mb4_unicode_ci` ENGINE = InnoDB');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('DROP TABLE orders');
    }
}
