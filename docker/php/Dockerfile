FROM php:8.3-fpm-alpine

RUN apk add --no-cache \
    git \
    icu-dev \
    libzip-dev \
    unzip \
    bash \
    oniguruma-dev \
    mysql-client \
    && docker-php-ext-configure intl \
    && docker-php-ext-install pdo_mysql intl opcache zip

# Composer
COPY --from=composer:2.7 /usr/bin/composer /usr/bin/composer

WORKDIR /var/www/backend

CMD ["php-fpm"]
