FROM php:8.2-apache

# Install system deps and PHP extensions
RUN apt-get update && apt-get install -y git unzip \
    && docker-php-ext-install mysqli pdo pdo_mysql \
    && rm -rf /var/lib/apt/lists/*

# Aktifkan mod_rewrite
RUN a2enmod rewrite

# Set working directory
WORKDIR /var/www/html

# Copy backend source
COPY ./backend /var/www/html/

# Install Composer and dependencies for Google API Client
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer
RUN composer install --no-interaction --no-progress --prefer-dist || true

EXPOSE 80
