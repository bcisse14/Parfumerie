<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20251220195700 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Add teneur (0-5 rating) to perfumes';
    }

    public function up(Schema $schema): void
    {
        // Using DECIMAL for stable storage and predictable formatting (e.g. 4.5)
        $this->addSql('ALTER TABLE perfumes ADD teneur DECIMAL(2,1) DEFAULT NULL');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('ALTER TABLE perfumes DROP teneur');
    }
}
