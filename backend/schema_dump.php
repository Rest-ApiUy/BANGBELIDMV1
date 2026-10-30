<?php
require 'vendor/autoload.php';
$app = require 'bootstrap/app.php';
$app->make('Illuminate\Contracts\Console\Kernel')->bootstrap();
config(['database.default' => 'sqlite']);
config(['database.connections.sqlite' => array_merge(config('database.connections.sqlite', []), ['driver'=>'sqlite', 'database'=>':memory:', 'prefix'=>'', 'foreign_key_constraints'=>true])]);
config(['cache.default' => 'array', 'permission.cache.store' => 'array', 'telescope.enabled'=>false, 'telescope.storage.database.connection'=>'sqlite']);
Illuminate\Support\Facades\DB::purge('sqlite');
Illuminate\Support\Facades\Artisan::call('migrate:fresh', ['--database'=>'sqlite', '--force'=>true, '--no-interaction'=>true]);
$pdo = Illuminate\Support\Facades\DB::connection('sqlite')->getPdo();
$tables = $pdo->query("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name")->fetchAll(PDO::FETCH_COLUMN);
echo 'TABLE_COUNT=' . (count($tables)-1) . " (excluding migrations table)\n";
foreach ($tables as $name) {
  if ($name === 'migrations') continue;
  $cols = $pdo->query('PRAGMA table_info("' . str_replace('"','""',$name) . '")')->fetchAll(PDO::FETCH_ASSOC);
  $idxs = $pdo->query('PRAGMA index_list("' . str_replace('"','""',$name) . '")')->fetchAll(PDO::FETCH_ASSOC);
  $fks = $pdo->query('PRAGMA foreign_key_list("' . str_replace('"','""',$name) . '")')->fetchAll(PDO::FETCH_ASSOC);
  echo "\n=== $name ===\n";
  foreach ($cols as $c) {
    $pk = $c['pk'] ? ' PK' : '';
    $notnull = $c['notnull'] ? ' NOT NULL' : ' NULL';
    $dflt = $c['dflt_value'] !== null ? ' DEFAULT ' . $c['dflt_value'] : '';
    echo sprintf("%-30s %-16s%s%s%s\n", $c['name'], strtoupper($c['type']), $pk, $notnull, $dflt);
  }
  foreach ($idxs as $i) if ($i['unique']) echo 'UNIQUE_INDEX ' . $i['name'] . "\n";
  foreach ($fks as $fk) echo 'FK ' . $fk['from'] . ' -> ' . $fk['table'] . '.' . $fk['to'] . ' (' . $fk['on_delete'] . ")\n";
}
