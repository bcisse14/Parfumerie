.DEFAULT_GOAL := help

DC := docker compose

.PHONY: help start stop reset logs ps backend-install backend-migrate backend-jwt frontend-install frontend

help:
	@echo "Targets:"
	@echo "  make start  - build + up + install deps + migrations"
	@echo "  make stop   - stop containers"
	@echo "  make reset  - remove volumes + rebuild"
	@echo "  make logs   - follow logs"

start:
	$(DC) up -d --build
	$(MAKE) backend-install
	$(MAKE) backend-jwt
	$(MAKE) backend-migrate
	$(MAKE) frontend-install
	@echo "Backend: http://localhost:8080"
	@echo "Frontend: http://localhost:5173"
	@echo "==> Bootstrap admin user"
	docker compose exec -T php sh -lc 'cd /var/www/backend && php bin/console app:ensure-admin'

stop:
	$(DC) stop

reset:
	$(DC) down -v --remove-orphans
	$(DC) up -d --build
	$(MAKE) start

logs:
	$(DC) logs -f --tail=200

ps:
	$(DC) ps

backend-install:
	$(DC) run --rm php sh -lc 'set -e; if [ ! -f composer.json ]; then echo "[backend] Creating Symfony project..."; composer create-project symfony/skeleton:"6.4.*" .; fi; composer require symfony/runtime; composer require symfony/orm-pack doctrine/doctrine-migrations-bundle symfony/validator symfony/serializer symfony/security-bundle symfony/maker-bundle --no-interaction; composer require lexik/jwt-authentication-bundle nelmio/cors-bundle --no-interaction; composer install --no-interaction'

backend-jwt:
	$(DC) run --rm php sh -lc 'set -e; if [ ! -f config/jwt/private.pem ]; then echo "[backend] Generating JWT keys..."; php bin/console lexik:jwt:generate-keypair --skip-if-exists; fi'

backend-migrate:
	$(DC) run --rm php sh -lc 'set -e; php bin/console doctrine:database:create --if-not-exists; php bin/console doctrine:migrations:migrate --no-interaction || true'

frontend-install:
	$(DC) run --rm node sh -lc 'set -e; if [ ! -f package.json ]; then echo "[frontend] Creating React app..."; npm create vite@latest . -- --template react-ts --yes; fi; npm install; if [ ! -f tailwind.config.js ] && [ ! -f tailwind.config.cjs ]; then npm install -D tailwindcss@3 postcss autoprefixer; npx tailwindcss init -p; fi; npm install -D @tailwindcss/forms; '

frontend:
	$(DC) restart node
	@echo "Frontend restarted: http://localhost:5173"
