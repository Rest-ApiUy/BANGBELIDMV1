<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Game;
use Illuminate\Http\Request;

class GameController extends Controller
{
    public function index(Request $request)
    {
        $activeCategories = \App\Models\Category::where('status', true)->pluck('nama')->toArray();
        
        $query = Game::where('status', true)
                     ->whereIn('kategori', $activeCategories);
        
        if ($request->has('kategori')) {
            $query->where('kategori', $request->kategori);
        }

        $games = $query->get()->map(function ($game) {
            if ($game->gambar && !str_starts_with($game->gambar, 'http')) {
                $game->gambar = asset('storage/' . $game->gambar);
            }
            if ($game->banner && !str_starts_with($game->banner, 'http')) {
                $game->banner = asset('storage/' . $game->banner);
            }
            return $game;
        });

        return response()->json([
            'status' => 'success',
            'data' => $games
        ]);
    }

    public function show($slug)
    {
        \Illuminate\Support\Facades\Log::info("GameController@show called with slug: '{$slug}'");
        
        $activeCategories = \App\Models\Category::where('status', true)->pluck('nama')->toArray();
        
        $game = Game::where('slug', $slug)
                    ->where('status', true)
                    ->whereIn('kategori', $activeCategories)
                    ->first();
        if (!$game) {
            \Illuminate\Support\Facades\Log::error("Game not found for slug: '{$slug}'");
            return response()->json([
                'status' => 'error',
                'message' => 'Game tidak ditemukan (404 dari database)'
            ], 404);
        }

        if ($game->gambar && !str_starts_with($game->gambar, 'http')) {
            $game->gambar = asset('storage/' . $game->gambar);
        }
        if ($game->banner && !str_starts_with($game->banner, 'http')) {
            $game->banner = asset('storage/' . $game->banner);
        }

        $products = \App\Models\Product::where('brand', $game->brand)
                        ->where('status', 'Aktif')
                        ->get();
        
        return response()->json([
            'status' => 'success',
            'data' => [
                'game' => $game,
                'products' => $products
            ]
        ]);
    }

    /**
     * Mapping game_code → SKU untuk provider nickname.
     * SKU mengikuti games.js di APICEKID (D:/APICEKID/cekid-backend/src/config/games.js)
     * yang langsung menembak ke gamestoreindonesia.com/api/v1/order/prepare/{SKU}
     */
    private static array $GAME_SKU_MAP = [
        // ============================================================
        // GAMES - NO ZONE ID REQUIRED
        // ============================================================

        // Mobile Legends variants (Indonesia, Global, Singapore, etc.) - butuh zone ID
        'mobile_legends'            => 'MOBILE_LEGENDS',
        'mobile-legends'            => 'MOBILE_LEGENDS',
        'mlbb'                      => 'MOBILE_LEGENDS',
        'mobile_legends_global'     => 'MOBILE_LEGENDS_GLOBAL',
        'mobile_legends_singapore'  => 'MOBILE_LEGENDS_SINGAPORE',
        'mobile_legends_philippines'=> 'MOBILE_LEGENDS_PHILIPPINES',
        'mobile_legends_brazil'     => 'MOBILE_LEGENDS_BRAZIL',
        'mobile_legends_russia'     => 'MOBILE_LEGENDS_RUSSIA',
        'mobile_legends_turkey'     => 'MOBILE_LEGENDS_TURKEY',
        'mobile_legends_vietnam'    => 'MOBILE_LEGENDS_VIETNAM',
        'mobile_legends_thailand'   => 'MOBILE_LEGENDS_THAILAND',
        'mobile_legends_indonesia'  => 'MOBILE_LEGENDS',

        // Free Fire - pakai cek-username.onrender.com untuk nickname asli
        'free_fire'                 => 'FREE_FIRE_CEKUSERNAME',
        'free-fire'                 => 'FREE_FIRE_CEKUSERNAME',
        'ff'                        => 'FREE_FIRE_CEKUSERNAME',
        'free_fire_global'          => 'FREE_FIRE_GLOBAL',
        'free_fire_max'             => 'FREE_FIRE_MAX',

        // PUBG
        'pubg_mobile'               => 'PUBG_MOBILE',
        'pubg-mobile'               => 'PUBG_MOBILE',
        'pubg_mobile_global'        => 'PUBG_MOBILE_GLOBAL',
        'pubg_mobile_indonesia'     => 'PUBG_MOBILE_INDONESIA',
        'pubg_new_state'            => 'PUBG_NEW_STATE',

        // Genshin Impact
        'genshin_impact'            => 'GENSHIN',
        'genshin-impact'            => 'GENSHIN',
        'genshin'                   => 'GENSHIN',
        'genshin_impact_id'         => 'GENSHIN_IMPACT_ID',

        // Honkai
        'honkai_impact_3'           => 'HONKAI_IMPACT_3',
        'honkai-star-rail'          => 'STAR_RAIL',
        'honkai_star_rail'          => 'STAR_RAIL',
        'star_rail'                 => 'STAR_RAIL',
        'honkai_star_rail_login'    => 'HONKAI_STAR_RAIL_LOGIN',

        // Zenless Zone Zero
        'zenless_zone_zero'         => 'ZZZ',
        'zzz'                       => 'ZZZ',
        'zenless_zone_zero_login'   => 'ZENLESS_ZONE_ZERO_LOGIN',

        // Wuthering Waves
        'wuthering_waves'           => 'WUWA',
        'wuwa'                      => 'WUWA',
        'wuthering_waves_login'     => 'WUTHERING_WAVES_LOGIN',

        // Valorant
        'valorant'                  => 'VALORANT',

        // Call of Duty
        'call_of_duty_mobile'       => 'CALL_OF_DUTY_MOBILE',
        'codm'                      => 'CALL_OF_DUTY_MOBILE',
        'call_of_duty_warzone_mobile' => 'CALL_OF_DUTY_WARZONE_MOBILE',

        // Arena of Valor / Garena AOV
        'arena_of_valor'            => 'ARENA_OF_VALOR',
        'aov'                       => 'ARENA_OF_VALOR',
        'garena_aov'                => 'GARENA_AOV',

        // League of Legends
        'wild_rift'                 => 'WILD_RIFT',
        'league_of_legends_wild_rift' => 'WILD_RIFT',
        'league_of_legends'         => 'LEAGUE_OF_LEGENDS',

        // Teamfight Tactics
        'teamfight_tactics'         => 'TEAMFIGHT_TACTICS',
        'tft'                       => 'TEAMFIGHT_TACTICS',
        'teamfight_tactics_mobile'  => 'TEAMFIGHT_TACTICS',

        // Clash
        'clash_of_clans'            => 'CLASH_OF_CLANS',
        'coc'                       => 'CLASH_OF_CLANS',
        'clash_of_clans_login'      => 'CLASH_OF_CLANS_LOGIN',
        'clash_royale'              => 'CLASH_ROYALE',
        'clash_royale_login'        => 'CLASH_ROYALE_LOGIN',

        // Brawl Stars
        'brawl_stars'               => 'BRAWL_STARS',
        'brawl_stars_login'         => 'BRAWL_STARS_LOGIN',

        // Roblox
        'roblox'                    => 'ROBLOX',
        'roblox_login'              => 'ROBLOX_LOGIN',

        // Steam
        'steam_wallet'              => 'STEAM_WALLET',
        'steam'                     => 'STEAM_WALLET',

        // EA FC / FIFA Mobile
        'ea_fc_mobile'              => 'EA_FC_MOBILE',
        'fifa_mobile'               => 'FIFA_MOBILE',
        'fc_mobile'                 => 'EA_FC_MOBILE',

        // Blood Strike
        'blood_strike'              => 'BLOOD_STRIKE',

        // Honkai Impact 3
        'honkai_impact_3'           => 'HONKAI_IMPACT_3',

        // Ragnarok
        'ragnarok_m_eternal_love'   => 'RAGNAROK_M_ETERNAL_LOVE',
        'ragnarok_origin_global'    => 'RAGNAROK_ORIGIN_GLOBAL',
        'ragnarok_x'                => 'RAGNAROK_X',

        // Point Blank
        'point_blank'               => 'POINT_BLANK',

        // Rise of Kingdoms
        'rise_of_kingdoms'          => 'RISE_OF_KINGDOMS',

        // Whiteout Survival
        'whiteout_survival'         => 'WHITEOUT_SURVIVAL',
        'whiteout_survival_frost_star' => 'WHITEOUT_SURVIVAL_FROST_STAR',

        // State of Survival
        'state_of_survival'         => 'STATE_OF_SURVIVAL',

        // Tower of Fantasy
        'tower_of_fantasy'          => 'TOWER_OF_FANTASY',

        // Solo Leveling
        'solo_leveling_arise'       => 'SOLO_LEVELING_ARISE',
        'solo_leveling_arise_login' => 'SOLO_LEVELING_ARISE_LOGIN',

        // Stumble Guys
        'stumble_guys'              => 'STUMBLE_GUYS',

        // Pokemon Unite
        'pokemon_unite'             => 'POKEMON_UNITE',

        // Punishing Gray Raven
        'punishing_gray_raven'      => 'PUNISHING_GRAY_RAVEN',

        // Top Eleven
        'top_eleven'                => 'TOP_ELEVEN',
        'top_eleven_login'          => 'TOP_ELEVEN_LOGIN',

        // Unipin
        'unipin'                    => 'UNIPIN',

        // Spotify
        'spotify'                   => 'SPOTIFY_PREMIUM',
        'spotify_premium'           => 'SPOTIFY_PREMIUM',

        // Razer Gold
        'razer_gold'                => 'RAZER_GOLD',

        // Poppo Live
        'popo_live'                 => 'POPO_LIVE',

        // RF Online
        'rf_classic'                => 'RF_CLASSIC',
        'rf_remastered'             => 'RF_REMASTERED',

        // Aether Gazer
        'aether_gazer'              => 'AETHER_GAZER',
        'aether_gazer_login'        => 'AETHER_GAZER_LOGIN',

        // Marvel Snap
        'marvel_snap'               => 'MARVEL_SNAP',

        // Identity V
        'identity_v'                => 'IDENTITY_V',

        // Eggy Party
        'eggy_party'                => 'EGGY_PARTY',

        // Lords Mobile
        'lords_mobile'              => 'LORDS_MOBILE',

        // Dragonheir
        'dragonheir'                => 'DRAGONHEIR',

        // Life After
        'life_after'                => 'LIFE_AFTER',

        // Delta Force
        'delta_force'               => 'DELTA_FORCE',
        'delta_force_garena'        => 'DELTA_FORCE_GARENA',

        // Farlight 84
        'farlight_84'               => 'FARLIGHT_84',

        // Arena Breakout
        'arena_breakout'            => 'ARENA_BREAKOUT',
        'arena_breakout_infinite'   => 'ARENA_BREAKOUT_INFINITE',

        // MU Origin
        'mu_origin_2'               => 'MU_ORIGIN_2',
        'mu_origin_3_sea'           => 'MU_ORIGIN_3_SEA',

        // Magic Chess
        'magic_chess_go_go'         => 'MAGIC_CHESS_GO_GO',

        // Maplestory R
        'maplestory_r'              => 'MAPLESTORY_R',

        // Marvel Rivals
        'marvel_rivals'             => 'MARVEL_RIVALS',

        // Metal Slug Awakening
        'metal_slug_awakening'      => 'METAL_SLUG_AWAKENING',

        // Mobile Legends Adventure
        'mobile_legends_adventure'  => 'MOBILE_LEGENDS_ADVENTURE',

        // Moonlight Blade
        'moonlight_blade_m'         => 'MOONLIGHT_BLADE_M',

        // Never After
        'never_after_global'        => 'NEVER_AFTER_GLOBAL',

        // Night Crows
        'night_crows'               => 'NIGHT_CROWS',

        // Octopath Traveler
        'octopath_traveler'         => 'OCTOPATH_TRAVELER',

        // One Punch Man
        'one_punch_man_strongest'   => 'ONE_PUNCH_MAN_STRONGEST',
        'one_punch_man_world'       => 'ONE_PUNCH_MAN_WORLD',

        // Onmyoji Arena
        'onmyoji_arena'             => 'ONMYOJI_ARENA',

        // Perfect World
        'perfect_world_2_indonesia' => 'PERFECT_WORLD_2_INDONESIA',

        // Pokemon Unite
        'pokemon_unite'             => 'POKEMON_UNITE',

        // Revelation Mobile
        'revelation_mobile'         => 'REVELATION_MOBILE',

        // Rhythm Hive
        'rhythm_hive'               => 'RHYTHM_HIVE',

        // Ragnarok Origin
        'ragnarok_origin_global'    => 'RAGNAROK_ORIGIN_GLOBAL',

        // Seal M
        'seal_m'                    => 'SEAL_M',

        // Snowbreak
        'snowbreak_containment_zone' => 'SNOWBREAK_CONTAINMENT_ZONE',

        // Speed Drifters
        'speed_drifters'            => 'SPEED_DRIFTERS',

        // Super Sus
        'super_sus'                 => 'SUPER_SUS',

        // Sausage Man
        'sausage_man'               => 'SAUSAGE_MAN',

        // Tom and Jerry
        'tom_and_jerry_chase'       => 'TOM_AND_JERRY_CHASE',

        // Undawn
        'undawn'                    => 'UNDAWN',
        'undawn_global'             => 'UNDAWN_GLOBAL',

        // VNG / Zing
        'webtoon'                   => 'WEBTOON',
        'viu'                       => 'VIU',
        'vidio'                     => 'VIDIO',
        'wetv'                      => 'WETV',
        'we_tv'                     => 'WETV',

        // XBOX / PlayStation / Nintendo
        'xbox'                      => 'XBOX',
        'playstation_psn'           => 'PLAYSTATION_PSN',
        'nintendo_eshop'            => 'NINTENDO_ESHOP',

        // Google Play / Apple / Battle.net
        'google_play'               => 'GOOGLE_PLAY',
        'battle_net_gift_card'      => 'BATTLE_NET_GIFT_CARD',
        'mycard'                    => 'MYCARD',
        'unipin'                    => 'UNIPIN',

        // Garena Shell
        'garena_shell'              => 'GARENA_SHELL',

        // Honor of Kings
        'honor_of_kings'            => 'HONOR_OF_KINGS',

        // Heroes Evolved
        'heroes_evolved'            => 'HEROES_EVOLVED',

        // Lords Mobile
        'lords_mobile'              => 'LORDS_MOBILE',

        // Zepeto
        'zepeto'                    => 'ZEPETO',

        // World War Heroes
        'world_war_heroes'          => 'WORLD_WAR_HEROES',

        // Asphalt 9
        'asphalt_9_legends'         => 'ASPHALT_9_LEGENDS',

        // Growtopia
        'growtopia'                 => 'GROWTOPIA',

        // Laplas M
        'laplace_m'                 => 'LAPLACE_M',

        // Likee
        'likee'                     => 'LIKEE',

        // Lita
        'lita'                      => 'LITA',

        // LivU
        'livu'                      => 'LIVU',

        // Lost Saga
        'lost_saga_origin'          => 'LOST_SAGA_ORIGIN',

        // Love Nikki
        'love_nikki'                => 'LOVE_NIKKI',
        'love_and_deepspace'        => 'LOVE_AND_DEEPSPACE',

        // Ludo Club
        'ludo_club'                 => 'LUDO_CLUB',

        // Luna New World
        'luna_new_world'            => 'LUNA_NEW_WORLD',

        // NBA Infinite
        'nba_infinite'              => 'NBA_INFINITE',

        // Naruto
        'naruto_slugfest_x'         => 'NARUTO_SLUGFEST_X',

        // Perfect World
        'perfect_world_2_indonesia' => 'PERFECT_WORLD_2_INDONESIA',

        // Phantasy Star
        'phantasy_star_online_2'    => 'PHANTASY_STAR_ONLINE_2',

        // Point Blank
        'point_blank'               => 'POINT_BLANK',

        // Poppo Live
        'popo_live'                 => 'POPO_LIVE',

        // RF Online
        'rf_classic'                => 'RF_CLASSIC',
        'rf_remastered'             => 'RF_REMASTERED',

        // Rise of Kingdoms
        'rise_of_kingdoms'          => 'RISE_OF_KINGDOMS',

        // Roblox
        'roblox'                    => 'ROBLOX',
        'roblox_login'              => 'ROBLOX_LOGIN',

        // StarMaker
        'starmaker'                 => 'STARMAKER',

        // Steam Wallet
        'steam_wallet'              => 'STEAM_WALLET',
        'steam'                     => 'STEAM_WALLET',

        // Tarisland
        'tarisland'                 => 'TARISLAND',

        // Tinder
        'tinder'                    => 'TINDER',

        // Top Eleven
        'top_eleven'                => 'TOP_ELEVEN',
        'top_eleven_login'          => 'TOP_ELEVEN_LOGIN',

        // Tower of Fantasy
        'tower_of_fantasy'          => 'TOWER_OF_FANTASY',

        // Unipin
        'unipin'                    => 'UNIPIN',

        // ExitLag
        'exitlag'                   => 'EXITLAG',

        // 8 Ball Pool
        'eight_ball_pool'           => '8_BALL_POOL',

        // Ace Racer
        'ace_racer'                 => 'ACE_RACER',

        // AFK Journey
        'afk_journey'               => 'AFK_JOURNEY',

        // Age of Empires Mobile
        'age_of_empires_mobile'     => 'AGE_OF_EMPIRES_MOBILE',

        // Arknights
        'arknights_global_login'    => 'ARKNIGHTS_GLOBAL_LOGIN',
        'arknights_endfield'        => 'ARKNIGHTS_ENDFIELD',

        // Atlantica Rebirth
        'atlantica_rebirth'         => 'ATLANTICA_REBIRTH',

        // AU2 Mobile
        'au2_mobile'                => 'AU2_MOBILE',

        // Azur Lane
        'azur_lane'                 => 'AZUR_LANE',

        // BLEACH Mobile 3D
        'bleach_mobile_3d'          => 'BLEACH_MOBILE_3D',

        // Battle Net Gift Card
        'battle_net_gift_card'      => 'BATTLE_NET_GIFT_CARD',

        // Be The King
        'be_the_king'               => 'BE_THE_KING',

        // Black Clover M
        'black_clover_m'            => 'BLACK_CLOVER_M',
        'black_clover_mobile_login' => 'BLACK_CLOVER_MOBILE_LOGIN',

        // Brawl Stars Login
        'brawl_stars_login'         => 'BRAWL_STARS_LOGIN',

        // BStation / Bilibili
        'bstation_bilibili'         => 'BSTATION_BILIBILI',

        // By.U
        'by_u'                      => 'BY_U',

        // Call of Duty Warzone
        'call_of_duty_warzone_mobile' => 'CALL_OF_DUTY_WARZONE_MOBILE',

        // Chamet
        'chamet'                    => 'CHAMET',

        // Chimeraland
        'chimeraland'               => 'CHIMERALAND',

        // Cloud Song
        'cloud_song'                => 'CLOUD_SONG',

        // Command and Conquer
        'command_and_conquer_legions' => 'COMMAND_AND_CONQUER_LEGIONS',

        // Crisis Action
        'crisis_action'             => 'CRISIS_ACTION',

        // Dead by Daylight
        'dead_by_daylight_mobile'   => 'DEAD_BY_DAYLIGHT_MOBILE',

        // Devil May Cry
        'devil_may_cry_peak_of_combat' => 'DEVIL_MAY_CRY_PEAK_OF_COMBAT',

        // Dota Auto Chess
        'dota_auto_chess'           => 'DOTA_AUTO_CHESS',

        // Draconia Saga
        'draconia_saga'             => 'DRACONIA_SAGA',

        // Dragon Nest
        'dragon_nest_2_evolution'   => 'DRAGON_NEST_2_EVOLUTION',
        'dragon_nest_m_classic'     => 'DRAGON_NEST_M_CLASSIC',

        // Dragon Raja
        'dragon_raja_sea'           => 'DRAGON_RAJA_SEA',

        // Dunk City Dynasty
        'dunk_city_dynasty'         => 'DUNK_CITY_DYNASTY',

        // Dynasty Warriors
        'dynasty_warriors_overlords' => 'DYNASTY_WARRIORS_OVERLORDS',

        // Echocalypse
        'echocalypse'               => 'ECHOCALYPSE',

        // Ensemble Stars
        'ensemble_stars_music'      => 'ENSEMBLE_STARS_MUSIC',

        // eFootball
        'efootball_login'           => 'EFOOTBALL_LOGIN',

        // Fortnite
        'fortnite'                  => 'FORTNITE',

        // Genshin Impact ID
        'genshin_impact_id'         => 'GENSHIN_IMPACT_ID',

        // Goddess of Victory Nikke
        'goddess_of_victory_nikke'  => 'GODDESS_OF_VICTORY_NIKKE',

        // Hago
        'hago'                      => 'HAGO',

        // Harry Potter
        'harry_potter_magic_awakened' => 'HARRY_POTTER_MAGIC_AWAKENED',

        // Hay Day
        'hay_day_login'             => 'HAY_DAY_LOGIN',

        // Infinity Nikki
        'infinity_nikki_login'      => 'INFINITY_NIKKI_LOGIN',

        // iQIYI
        'iqiyi'                     => 'IQIYI',

        // Knives Out
        'knives_out'                => 'KNIVES_OUT',

        // Legends of Runeterra
        'legends_of_runeterra'      => 'LEGENDS_OF_RUNETERRA',

        // Life Makeover
        'life_makeover'             => 'LIFE_MAKEOVER',

        // Light of Thel
        'light_of_thel'             => 'LIGHT_OF_THEL',

        // Lokapala
        'lokapala'                  => 'LOKAPALA',

        // Mango Live
        'mango_live'                => 'MANGO_LIVE',

        // MangaToon
        'mangatoon'                 => 'MANGATOON',

        // Miracle Perfect Skyline
        'mirage_perfect_skyline'    => 'MIRAGE_PERFECT_SKYLINE',

        // MyCard
        'mycard'                    => 'MYCARD',

        // Never After
        'never_after_global'        => 'NEVER_AFTER_GLOBAL',

        // Perfect World 2
        'perfect_world_2_indonesia' => 'PERFECT_WORLD_2_INDONESIA',

        // Phantasy Star
        'phantasy_star_online_2'    => 'PHANTASY_STAR_ONLINE_2',

        // Ragnarok X
        'ragnarok_x'                => 'RAGNAROK_X',

        // Razer Gold
        'razer_gold'                => 'RAZER_GOLD',

        // Revelation Mobile
        'revelation_mobile'         => 'REVELATION_MOBILE',

        // Rhythm Hive
        'rhythm_hive'               => 'RHYTHM_HIVE',

        // Roblox Login
        'roblox_login'              => 'ROBLOX_LOGIN',

        // Shining Nikki
        'shining_nikki'             => 'SHINING_NIKKEI',

        // Solo Leveling
        'solo_leveling_arise'       => 'SOLO_LEVELING_ARISE',
        'solo_leveling_arise_login' => 'SOLO_LEVELING_ARISE_LOGIN',

        // Speed Drifters
        'speed_drifters'            => 'SPEED_DRIFTERS',

        // Spotify Premium
        'spotify_premium'           => 'SPOTIFY_PREMIUM',

        // State of Survival
        'state_of_survival'         => 'STATE_OF_SURVIVAL',

        // Stumble Guys
        'stumble_guys'              => 'STUMBLE_GUYS',

        // Super Sus
        'super_sus'                 => 'SUPER_SUS',

        // Tarisland
        'tarisland'                 => 'TARISLAND',

        // Teamfight Tactics
        'teamfight_tactics'         => 'TEAMFIGHT_TACTICS',
        'teamfight_tactics_mobile'  => 'TEAMFIGHT_TACTICS',

        // The Ants
        'the_ants'                  => 'THE_ANTS',

        // The Legend of Neverland
        'the_legend_of_neverland'   => 'THE_LEGEND_OF_NEVERLAND',

        // Throne and Liberty
        'throne_and_liberty'        => 'THRONE_AND_LIBERTY',

        // Tower of Fantasy
        'tower_of_fantasy'          => 'TOWER_OF_FANTASY',

        // Undawn
        'undawn'                    => 'UNDAWN',
        'undawn_global'             => 'UNDAWN_GLOBAL',

        // VIDIO
        'vidio'                     => 'VIDIO',

        // WeSing
        'wesing'                    => 'WESING',

        // WeTV
        'wetv'                      => 'WETV',

        // Where Winds Meet
        'where_winds_meet'          => 'WHERE_WINDS_MEET',

        // Whiteout Survival
        'whiteout_survival'         => 'WHITEOUT_SURVIVAL',
        'whiteout_survival_frost_star' => 'WHITEOUT_SURVIVAL_FROST_STAR',

        // World War Heroes
        'world_war_heroes'          => 'WORLD_WAR_HEROES',

        // Wuthering Waves
        'wuthering_waves'           => 'WUWA',
        'wuthering_waves_login'     => 'WUTHERING_WAVES_LOGIN',

        // Zenless Zone Zero
        'zenless_zone_zero'         => 'ZZZ',
        'zenless_zone_zero_login'   => 'ZENLESS_ZONE_ZERO_LOGIN',

        // Zepeto
        'zepeto'                    => 'ZEPETO',

        // YS 6 Mobile
        'ys_6_mobile'               => 'YS_6_MOBILE',

        // ============================================================
        // E-WALLET (pakai SKU EWALLETS di APICEKID)
        // ============================================================
        'dana'                      => 'DANA',
        'ovo'                       => 'OVO',
        'gopay'                     => 'GOPAY',
        'go_pay'                    => 'GOPAY',
        'shopeepay'                 => 'SHOPEEPAY',
        'shopee_pay'                => 'SHOPEEPAY',
        'linkaja'                   => 'LINKAJA',

        // ============================================================
        // BANK
        // ============================================================
        'bri'                       => 'BRI',
        'bca'                       => 'BCA',
        'bni'                       => 'BNI',
        'mandiri'                   => 'MANDIRI',

        // ============================================================
        // PULSA & PLN
        // ============================================================
        'pulsa'                     => 'PULSA',
        'pln'                       => 'PLN_PREPAID',
        'pln_prepaid'               => 'PLN_PREPAID',
        'pln_token'                 => 'TOKEN_LISTRIK_PLN',
        'token_listrik_pln'         => 'TOKEN_LISTRIK_PLN',
        'telkomsel'                 => 'TELKOMSEL',
        'indosat'                   => 'INDOSAT',
        'xl'                        => 'XL',
        'tri'                       => 'TRI',
        'smartfren'                 => 'SMARTFREN',
        'axis'                      => 'AXIS',
        'by_u'                      => 'BY_U',
    ];

    public function checkNickname(Request $request)
    {
        $request->validate([
            'game_code' => 'required|string',
            'user_id'   => 'required|string',
            'zone_id'   => 'nullable|string',
        ]);

        $gameCode = strtolower(trim($request->game_code));
        $userId   = trim($request->user_id);
        $zoneId   = $request->zone_id ? trim($request->zone_id) : null;

        // Resolve SKU: dari mapping, atau uppercase dari game_code sebagai fallback
        $sku = self::$GAME_SKU_MAP[$gameCode]
            ?? strtoupper(str_replace(['-', ' '], '_', $gameCode));

        // Khusus Free Fire: gunakan cek-username.onrender.com (return nickname asli)
        if ($sku === 'FREE_FIRE_CEKUSERNAME') {
            $url = 'https://cek-username.onrender.com/game/freefire?uid=' . urlencode($userId);
        } else {
            // Bangun URL ke gamestoreindonesia API
            $url = 'https://gamestoreindonesia.com/api/v1/order/prepare/' . $sku
                . '?userId=' . urlencode($userId);

            if ($zoneId) {
                $url .= '&zoneId=' . urlencode($zoneId);
            }
        }

        try {
            $response = \Illuminate\Support\Facades\Http::retry(2, 500)
                ->timeout(10)
                ->withHeaders([
                    'User-Agent' => 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                    'Accept'     => 'application/json',
                ])
                ->get($url);

            if ($response->successful()) {
                $data = $response->json();

                // cek-username.onrender.com & gamestoreindonesia keduanya: { "message": "Success", "data": "nickname" }
                if (isset($data['message']) && $data['message'] === 'Success' && isset($data['data'])) {
                    return response()->json([
                        'success' => true,
                        'data' => [
                            'username' => $data['data'],
                            'user_id'  => $userId,
                            'zone_id'  => $zoneId,
                        ]
                    ]);
                }

                // Jika ada pesan error dari API (misal ID tidak ditemukan)
                $errMsg = $data['message'] ?? ($data['error'] ?? 'ID tidak ditemukan');
                \Illuminate\Support\Facades\Log::warning("CekID API: {$errMsg}", [
                    'sku' => $sku, 'userId' => $userId, 'zoneId' => $zoneId,
                ]);

                return response()->json([
                    'success' => false,
                    'message' => $errMsg,
                ], 404);
            }

            \Illuminate\Support\Facades\Log::warning('CekID API response not successful', [
                'sku'    => $sku,
                'status' => $response->status(),
                'body'   => $response->body(),
            ]);

        } catch (\Exception $e) {
            \Illuminate\Support\Facades\Log::error('CekID API Error: ' . $e->getMessage(), [
                'sku' => $sku, 'userId' => $userId,
            ]);
        }

        // Fallback jika API tidak bisa dihubungi
        return response()->json([
            'success' => false,
            'message' => 'Gagal mengecek ID, silakan isi secara manual atau coba lagi.',
        ], 503);
    }
}
