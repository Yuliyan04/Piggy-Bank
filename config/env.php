<?php
function env(string $key, $default = null) {
    static $vars = null;
    if ($vars === null) {
        $vars = [];
        $file = __DIR__ . '/../.env';
        if (is_file($file)) {
            foreach (file($file, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) as $line) {
                $line = trim($line);
                if ($line === '' || $line[0] === '#') continue;
                $pos = strpos($line, '=');
                if ($pos === false) continue;
                $name = trim(substr($line, 0, $pos));
                $value = trim(substr($line, $pos + 1));
                $vars[$name] = $value;
            }
        }
    }
    $fromEnv = getenv($key);
    if ($fromEnv !== false && $fromEnv !== '') return $fromEnv;
    if (array_key_exists($key, $vars)) return $vars[$key];
    return $default;
}
