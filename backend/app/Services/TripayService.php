<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class TripayService
{
    protected $apiKey;
    protected $privateKey;
    protected $merchantCode;
    protected $mode; // 'sandbox' or 'production'

    public function __construct()
    {
        $this->apiKey = env('TRIPAY_API_KEY');
        $this->privateKey = env('TRIPAY_PRIVATE_KEY');
        $this->merchantCode = env('TRIPAY_MERCHANT_CODE');
        $this->mode = env('TRIPAY_MODE', 'sandbox');
    }

    protected function getBaseUrl()
    {
        return $this->mode === 'production' 
            ? 'https://tripay.co.id/api/' 
            : 'https://tripay.co.id/api-sandbox/';
    }

    public function getPaymentChannels()
    {
        $response = Http::withToken($this->apiKey)
            ->get($this->getBaseUrl() . 'merchant/payment-channel');

        return $response->json();
    }

    public function requestTransaction($method, $amount, $customerName, $customerEmail, $customerPhone, $orderItems, $returnUrl, ?string $merchantRef = null, ?int $expirationSeconds = null)
    {
        $merchantRef ??= 'INV-' . time() . '-' . rand(1000, 9999);
        $expirationSeconds ??= 1800;
        
        $signature = hash_hmac('sha256', $this->merchantCode . $merchantRef . $amount, $this->privateKey);

        $data = [
            'method'         => $method,
            'merchant_ref'   => $merchantRef,
            'amount'         => $amount,
            'customer_name'  => $customerName,
            'customer_email' => $customerEmail,
            'customer_phone' => $customerPhone,
            'order_items'    => $orderItems,
            'return_url'     => $returnUrl,
            'expired_time'   => (time() + $expirationSeconds),
            'signature'      => $signature
        ];

        $response = Http::withToken($this->apiKey)
            ->post($this->getBaseUrl() . 'transaction/create', $data);

        if ($response->failed()) {
            Log::error('Tripay Request Failed: ', $response->json());
        }

        return $response->json();
    }

    public function validateSignature($jsonSignature, $jsonContent)
    {
        $signature = hash_hmac('sha256', $jsonContent, $this->privateKey);
        return hash_equals($signature, $jsonSignature);
    }
}