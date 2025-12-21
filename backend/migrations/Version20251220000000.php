<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20251220000000 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Add is_on_sale flag to perfumes';
    }

    public function up(Schema $schema): void
    {
        $this->addSql('ALTER TABLE perfumes ADD is_on_sale TINYINT(1) NOT NULL DEFAULT 0');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('ALTER TABLE perfumes DROP is_on_sale');
    }
}
