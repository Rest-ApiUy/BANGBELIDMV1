<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class DigiflazzService
{
    protected $username;
    protected $apiKey;
    protected $mode; // 'development' or 'production'

    public function __construct()
    {
        $this->username = env('DIGIFLAZZ_USERNAME');
        $this->apiKey = env('DIGIFLAZZ_API_KEY');
        $this->mode = env('DIGIFLAZZ_MODE', 'development');
    }

    protected function getBaseUrl()
    {
        // Digiflazz v1 endpoint is the same for dev/prod, but the testing uses a specific destination number
        return 'https://api.digiflazz.com/v1/';
    }

    protected function generateSignature($refId)
    {
        return md5($this->username . $this->apiKey . $refId);
    }

    public function getPriceList()
    {
        $signature = md5($this->username . $this->apiKey . 'pricelist');
        
        $response = Http::post($this->getBaseUrl() . 'price-list', [
            'cmd' => 'prepaid',
            'username' => $this->username,
            'sign' => $signature
        ]);

        return $response->json();
    }

    public function createTransaction($buyerSkuCode, $customerNo, $refId)
    {
        $signature = $this->generateSignature($refId);

        // If in development mode, Digiflazz recommends using testing destination numbers for success/fail testing
        if ($this->mode === 'development') {
            // Usually keeping it as is, but we could mock or log
        }

        $data = [
            'username' => $this->username,
            'buyer_sku_code' => $buyerSkuCode,
            'customer_no' => $customerNo,
            'ref_id' => $refId,
            'sign' => $signature,
            'msg' => ''
        ];

        $response = Http::post($this->getBaseUrl() . 'transaction', $data);

        if ($response->failed()) {
            Log::error('Digiflazz Transaction Failed: ', $response->json());
        }

        return $response->json();
    }
}