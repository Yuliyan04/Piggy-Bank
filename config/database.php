<?php
/**
 * Returns a singleton PDO connection to the MySQL database.
 * All queries must use prepared statements - never interpolate user data.
 */
function getDB(): PDO {
    static $pdo = null;
    if ($pdo !== null) return $pdo;

    $host    = 'localhost';
    $dbname  = 'coin_collector';
    $user    = 'root';
    $pass    = '';             // Change if your MariaDB root has a password
    $charset = 'utf8mb4';

    $dsn = "mysql:host=$host;dbname=$dbname;charset=$charset";

    $pdo = new PDO($dsn, $user, $pass, [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES   => false,
    ]);

    return $pdo;
}
