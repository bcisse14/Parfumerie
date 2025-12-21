<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20251220213000 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Add promotion fields (sale price / discount percent) to perfumes.';
    }

    public function up(Schema $schema): void
    {
        $table = $schema->getTable('perfumes');

        if (!$table->hasColumn('sale_price_cents')) {
            $this->addSql('ALTER TABLE perfumes ADD sale_price_cents INT DEFAULT NULL');
        }
        if (!$table->hasColumn('discount_percent')) {
            $this->addSql('ALTER TABLE perfumes ADD discount_percent SMALLINT DEFAULT NULL');
        }

        // Backfill existing boolean promotions with a default percentage.
        $this->addSql('UPDATE perfumes SET discount_percent = 10 WHERE is_on_sale = 1 AND discount_percent IS NULL AND sale_price_cents IS NULL');
    }

    public function down(Schema $schema): void
    {
        $table = $schema->getTable('perfumes');

        if ($table->hasColumn('sale_price_cents')) {
            $this->addSql('ALTER TABLE perfumes DROP sale_price_cents');
        }
        if ($table->hasColumn('discount_percent')) {
            $this->addSql('ALTER TABLE perfumes DROP discount_percent');
        }
    }
}
