<?php
// CLI only. Repairs labels/descriptions without changing grants, names or status.
if (PHP_SAPI !== 'cli') exit('CLI only');
require_once __DIR__ . '/../../config/Database.php';
require_once __DIR__ . '/../../utils/PermissionText.php';

$db = Database::getInstance()->getConnection();
$apply = in_array('--apply', $argv, true);
$changes = [];
$backup = [];
foreach ($db->query('SELECT id, name, display_name, description FROM permissions')->fetchAll() as $row) {
    $display = repairPermissionText($row['display_name']);
    $description = repairPermissionText($row['description']);
    if ($display === $row['display_name'] && $description === $row['description']) continue;
    $backup[] = $row;
    $changes[] = ['id' => $row['id'], 'display' => $display, 'description' => $description,
        'old_display' => $row['display_name'], 'old_description' => $row['description']];
    echo $row['name'] . ': ' . $display . PHP_EOL;
}
if ($apply && $changes) {
    $backupPath = tempnam(sys_get_temp_dir(), 'permission-text-backup-');
    if ($backupPath === false || file_put_contents($backupPath, json_encode($backup, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT | JSON_THROW_ON_ERROR)) === false) {
        throw new RuntimeException('Could not back up permission labels. No changes applied.');
    }
    echo 'Label backup: ' . $backupPath . PHP_EOL;
    $db->beginTransaction();
    try {
        $update = $db->prepare('UPDATE permissions SET display_name = :display, description = :description WHERE id = :id AND BINARY display_name = BINARY :old_display AND BINARY description <=> BINARY :old_description');
        foreach ($changes as $change) $update->execute($change);
        $db->commit();
    } catch (Throwable $e) {
        $db->rollBack();
        throw $e;
    }
}
echo ($apply ? 'Applied ' : 'Dry run: ') . count($changes) . ' permission text repairs.' . PHP_EOL;
