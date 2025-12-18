<?php

declare(strict_types=1);

namespace App\UI\Console;

use App\Application\Auth\Admin\EnsureAdminUser\EnsureAdminUserCommand;
use App\Application\Auth\Admin\EnsureAdminUser\EnsureAdminUserHandler;
use Symfony\Component\Console\Attribute\AsCommand;
use Symfony\Component\Console\Command\Command;
use Symfony\Component\Console\Input\InputInterface;
use Symfony\Component\Console\Input\InputOption;
use Symfony\Component\Console\Output\OutputInterface;

#[AsCommand(
    name: 'app:ensure-admin',
    description: 'Creates or updates the bootstrap admin user (ROLE_ADMIN).',
)]
final class EnsureAdminUserConsoleCommand extends Command
{
    public function __construct(private readonly EnsureAdminUserHandler $handler)
    {
        parent::__construct();
    }

    protected function configure(): void
    {
        $this
            ->addOption('email', null, InputOption::VALUE_OPTIONAL, 'Admin email (or ADMIN_EMAIL env)')
            ->addOption('password', null, InputOption::VALUE_OPTIONAL, 'Admin password (or ADMIN_PASSWORD env)');
    }

    protected function execute(InputInterface $input, OutputInterface $output): int
    {
        $email = (string) ($input->getOption('email') ?? '');
        $password = (string) ($input->getOption('password') ?? '');

        if ($email === '') {
            $email = (string) ($_ENV['ADMIN_EMAIL'] ?? $_SERVER['ADMIN_EMAIL'] ?? '');
        }
        if ($password === '') {
            $password = (string) ($_ENV['ADMIN_PASSWORD'] ?? $_SERVER['ADMIN_PASSWORD'] ?? '');
        }

        if ($email === '' || $password === '') {
            $output->writeln('Skipping admin bootstrap (ADMIN_EMAIL/ADMIN_PASSWORD not set).');
            return Command::SUCCESS;
        }

        $result = $this->handler->handle(new EnsureAdminUserCommand($email, $password));

        $status = $result->created ? 'created' : ($result->updated ? 'updated' : 'ok');
        $output->writeln(sprintf('Admin user %s: %s (%s)', $status, $result->email, $result->id));

        return Command::SUCCESS;
    }
}
