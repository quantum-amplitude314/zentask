<?php

declare(strict_types=1);

namespace App\Migrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20261214055042 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Create the todo table and the per-user todo counter';
    }

    public function up(Schema $schema): void
    {
        $this->addSql('CREATE TABLE todo (id UUID NOT NULL, done BOOLEAN NOT NULL, created_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL, version INT DEFAULT 1 NOT NULL, number INT NOT NULL, title VARCHAR(255) NOT NULL, description TEXT NOT NULL, owner_id UUID NOT NULL, PRIMARY KEY (id))');
        $this->addSql('CREATE UNIQUE INDEX UNIQ_5A0EB6A07E3C61F996901F54 ON todo (owner_id, number)');
        $this->addSql('CREATE INDEX IDX_5A0EB6A07E3C61F9 ON todo (owner_id)');
        $this->addSql('ALTER TABLE todo ADD CONSTRAINT FK_5A0EB6A07E3C61F9 FOREIGN KEY (owner_id) REFERENCES "user" (id) NOT DEFERRABLE');
        $this->addSql('ALTER TABLE "user" ADD last_todo_number INT DEFAULT 0 NOT NULL');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('ALTER TABLE todo DROP CONSTRAINT FK_5A0EB6A07E3C61F9');
        $this->addSql('DROP TABLE todo');
        $this->addSql('ALTER TABLE "user" DROP last_todo_number');
    }
}
