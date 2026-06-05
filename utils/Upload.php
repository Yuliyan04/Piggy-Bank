<?php
class Upload {
    public static function save(array $file, string $prefix = 'coin'): string {
        if ($file['error'] !== UPLOAD_ERR_OK) {
            throw new RuntimeException('File upload failed (error code ' . $file['error'] . ').');
        }

        $type = mime_content_type($file['tmp_name']);
        if (!in_array($type, ALLOWED_IMAGE_TYPES)) {
            throw new RuntimeException('Only JPEG, PNG, and WebP images are allowed.');
        }

        if ($file['size'] > MAX_IMAGE_SIZE) {
            throw new RuntimeException('Image must be smaller than 5 MB.');
        }

        $ext = match ($type) {
            'image/jpeg' => 'jpg',
            'image/png'  => 'png',
            'image/webp' => 'webp',
            default      => 'jpg',
        };

        $filename = $prefix . '_' . bin2hex(random_bytes(8)) . '.' . $ext;
        $dest     = UPLOAD_DIR . $filename;

        if (!move_uploaded_file($file['tmp_name'], $dest)) {
            throw new RuntimeException('Failed to save uploaded file.');
        }

        return $filename;
    }

    public static function delete(string $filename): void {
        if (!$filename) return;
        $path = UPLOAD_DIR . $filename;
        if (file_exists($path)) unlink($path);
    }
}
