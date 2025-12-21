<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20251221100000 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Add promotion fields (sale price / discount percent) to perfume_variants.';
    }

    public function up(Schema $schema): void
    {
        $table = $schema->getTable('perfume_variants');

        if (!$table->hasColumn('sale_price_cents')) {
            $this->addSql('ALTER TABLE perfume_variants ADD sale_price_cents INT DEFAULT NULL');
        }
        if (!$table->hasColumn('discount_percent')) {
            $this->addSql('ALTER TABLE perfume_variants ADD discount_percent SMALLINT DEFAULT NULL');
        }
    }

    public function down(Schema $schema): void
    {
        $table = $schema->getTable('perfume_variants');

        if ($table->hasColumn('sale_price_cents')) {
            $this->addSql('ALTER TABLE perfume_variants DROP sale_price_cents');
        }
        if ($table->hasColumn('discount_percent')) {
            $this->addSql('ALTER TABLE perfume_variants DROP discount_percent');
        }
    }
}
