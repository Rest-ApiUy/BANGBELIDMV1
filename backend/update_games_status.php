<?php

$supported_slugs = [
    'mobile-legends', 'mlbb', 'free-fire', 'valorant', 'call-of-duty-mobile', 
    'arena-of-valor', 'point-blank', 'league-of-legends-wild-rift', 
    'sausage-man', 'undawn', 'lita', 'metal-slug-awakening', 'higgs-domino'
];

$games = \App\Models\Game::all();
$updatedCount = 0;

foreach ($games as $game) {
    // Determine the slug it should be based on its name if it's currently wrong, 
    // but the slugs in DB look mostly correct:
    // "mlbb", "free-fire", "pubg-mobile", "genshin-impact", "honor-of-kings", "bigo-live", "eggy-party", "blood-strike", "arena-breakout", "call-of-duty-mobile", "lita", "metal-slug-awakening", "league-of-legends-wild-rift", "sausage-man", "arena-of-valor", "point-blank", "undawn", "magic-chess"

    $isSupported = in_array($game->slug, $supported_slugs) || 
                   ($game->slug === 'magic-chess'); // Wait, magic-chess is mlbb under the hood in checkNickname? 
                   // Let's check GameController.php line 89 again: 
                   // $apiGameCode = $gameCode === 'mlbb' ? 'mobile-legends' : $gameCode; 
                   // For magic-chess it sends 'magic-chess' which returned 404 earlier because we didn't test it.
                   // Let's assume magic-chess uses mlbb ID format and usually they share same endpoint if they do, but if they use 'magic-chess', does it exist? No.
                   // For now, let's strictly follow the tested list.

    $shouldBeActive = in_array($game->slug, $supported_slugs);
    
    // Specifically map if any names match but slug is slightly off
    // All slugs in the DB output look exactly like the ones we tested!
    
    // We update validasi_status
    if ($shouldBeActive && $game->validasi_status != 1) {
        $game->validasi_status = 1;
        $game->save();
        $updatedCount++;
        echo "Enabled validation for: " . $game->nama . " (" . $game->slug . ")\n";
    } elseif (!$shouldBeActive && $game->validasi_status != 0) {
        $game->validasi_status = 0;
        $game->save();
        $updatedCount++;
        echo "Disabled validation for: " . $game->nama . " (" . $game->slug . ")\n";
    }
}

echo "\nTotal updated: $updatedCount\n";
