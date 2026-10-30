<?php

namespace Tests\Feature\Api;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Foundation\Testing\WithFaker;
use Tests\TestCase;

class ArticleTest extends TestCase
{
    use RefreshDatabase;

    /**
     * A basic feature test example.
     */
    public function test_can_get_active_articles(): void
    {
        \App\Models\Article::factory()->create([
            'title' => 'Promo Diskon',
            'slug' => 'promo-diskon',
            'content' => 'Isi promo',
            'is_active' => true
        ]);

        $response = $this->get('/api/articles');

        $response->assertStatus(200)
                 ->assertJsonStructure([
                     'success',
                     'data' => [
                         'data' => [
                             '*' => ['title', 'slug', 'content']
                         ]
                     ]
                 ]);
    }

    public function test_can_get_article_detail(): void
    {
        $article = \App\Models\Article::factory()->create([
            'is_active' => true
        ]);

        $response = $this->get('/api/articles/' . $article->slug);

        $response->assertStatus(200)
                 ->assertJson([
                     'success' => true,
                     'data' => [
                         'slug' => $article->slug
                     ]
                 ]);
    }
}
