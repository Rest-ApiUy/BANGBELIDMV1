<?php

namespace Tests\Unit;

use App\Http\Controllers\Api\CheckoutController;
use App\Models\User;
use PHPUnit\Framework\TestCase;

class CheckoutCustomerEmailTest extends TestCase
{
    public function test_authenticated_account_email_takes_precedence_over_submitted_email(): void
    {
        $user = new User(['email' => 'account@example.com']);

        $this->assertSame(
            'account@example.com',
            CheckoutController::resolveCustomerEmail($user, 'different@example.com')
        );
    }

    public function test_guest_checkout_keeps_the_submitted_email(): void
    {
        $this->assertSame(
            'guest@example.com',
            CheckoutController::resolveCustomerEmail(null, 'guest@example.com')
        );
    }
}
