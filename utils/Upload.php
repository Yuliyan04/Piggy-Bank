<?php
/* Image upload handler - implemented in PR 5 */
class Upload {
    public static function save(array $file, string $prefix = 'coin'): string {
        // Placeholder - full implementation in PR 5
        throw new RuntimeException('Upload::save not yet implemented');
    }

    public static function delete(string $filename): void {
        $path = UPLOAD_DIR . $filename;
        if ($filename && file_exists($path)) {
            unlink($path);
        }
    }
}
