FROM php:8.2-apache

# Apache設定
RUN a2enmod rewrite
RUN a2enmod auth_basic

# 必要なPHP拡張をインストール
RUN docker-php-ext-install fileinfo

# PHPのアップロード設定を変更
RUN echo "upload_max_filesize = 1G" >> /usr/local/etc/php/conf.d/uploads.ini
RUN echo "post_max_size = 1024M" >> /usr/local/etc/php/conf.d/uploads.ini
RUN echo "max_file_uploads = 20" >> /usr/local/etc/php/conf.d/uploads.ini

# Apacheのドキュメントルートを設定
ENV APACHE_DOCUMENT_ROOT=/var/www/html/app
RUN sed -ri -e 's!/var/www/html!${APACHE_DOCUMENT_ROOT}!g' /etc/apache2/sites-available/*.conf
RUN sed -ri -e 's!/var/www/html!${APACHE_DOCUMENT_ROOT}!g' /etc/apache2/apache2.conf /etc/apache2/conf-available/*.conf

# .htaccessを有効化
RUN sed -ri -e 's/AllowOverride None/AllowOverride All/g' /etc/apache2/apache2.conf /etc/apache2/conf-available/*.conf
RUN sed -ri -e 's/AllowOverride None/AllowOverride All/g' /etc/apache2/sites-available/*.conf

# 作業ディレクトリを設定
WORKDIR ${APACHE_DOCUMENT_ROOT}

# 権限設定
RUN chown -R www-data:www-data /var/www/html
RUN chmod -R 755 /var/www/html
RUN mkdir -p /var/www/html/app/uploads /var/www/html/app/data
RUN chown -R www-data:www-data /var/www/html/app/uploads /var/www/html/app/data
RUN chmod -R 755 /var/www/html/app/uploads
RUN chmod -R 755 /var/www/html/app/data

EXPOSE 80

