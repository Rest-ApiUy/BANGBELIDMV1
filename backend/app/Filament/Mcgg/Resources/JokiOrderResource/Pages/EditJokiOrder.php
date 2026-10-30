<?php

namespace App\Filament\Mcgg\Resources\JokiOrderResource\Pages;

use App\Filament\Mcgg\Resources\JokiOrderResource;
use App\Models\JokiMessage;
use Filament\Actions;
use Filament\Forms\Components\Textarea;
use Filament\Notifications\Notification;
use Filament\Resources\Pages\EditRecord;

class EditJokiOrder extends EditRecord
{
    protected static string $resource = JokiOrderResource::class;

    protected function getHeaderActions(): array
    {
        return [
            Actions\Action::make('kirim_pesan')
                ->label('💬 Kirim Pesan ke Customer')
                ->color('primary')
                ->icon('heroicon-o-chat-bubble-left-right')
                ->form([
                    Textarea::make('pesan')
                        ->label('Pesan untuk Customer')
                        ->placeholder('Tulis update progress, informasi, atau pertanyaan...')
                        ->required()
                        ->maxLength(1000)
                        ->rows(4),
                ])
                ->action(function (array $data) {
                    $order  = $this->getRecord();
                    $worker = auth()->user();

                    JokiMessage::create([
                        'joki_order_id' => $order->id,
                        'user_id'       => $worker->id,
                        'sender_type'   => 'worker',
                        'pesan'         => $data['pesan'],
                        'dibaca'        => false,
                    ]);

                    Notification::make()
                        ->title('Pesan terkirim ke customer!')
                        ->success()
                        ->send();
                })
                ->visible(fn () => $this->getRecord()->user_id !== null),

            Actions\Action::make('lihat_chat')
                ->label('Riwayat Chat')
                ->color('gray')
                ->icon('heroicon-o-chat-bubble-bottom-center-text')
                ->modalHeading('Riwayat Percakapan')
                ->modalContent(function () {
                    $order    = $this->getRecord();
                    $messages = JokiMessage::where('joki_order_id', $order->id)
                        ->with('user:id,nama')
                        ->orderBy('created_at')
                        ->get();

                    $html = '<div style="max-height:400px;overflow-y:auto;display:flex;flex-direction:column;gap:8px;padding:4px">';
                    foreach ($messages as $m) {
                        $isWorker = $m->sender_type === 'worker';
                        $isSystem = $m->sender_type === 'system';
                        $name     = $m->user?->nama ?? ucfirst($m->sender_type);
                        $time     = $m->created_at->format('d M H:i');

                        if ($isSystem) {
                            $html .= "<div style='text-align:center;font-size:0.75rem;color:#888;padding:4px 8px'>🤖 ".e($m->pesan)."</div>";
                        } else {
                            $align  = $isWorker ? 'right' : 'left';
                            $bg     = $isWorker ? '#4f46e5' : '#374151';
                            $html  .= "<div style='text-align:{$align}'>";
                            $safeName = e($name);
                            $safeTime = e($time);
                            $safeMessage = nl2br(e($m->pesan));
                            $html  .= "<div style='font-size:0.7rem;color:#9CA3AF;margin-bottom:2px'>{$safeName} • {$safeTime}</div>";
                            $html  .= "<div style='display:inline-block;max-width:80%;background:{$bg};color:white;border-radius:10px;padding:8px 12px;font-size:0.85rem;word-break:break-word'>{$safeMessage}</div>";
                            $html  .= "</div>";
                        }
                    }

                    if ($messages->isEmpty()) {
                        $html .= '<div style="text-align:center;color:#9CA3AF;padding:20px">Belum ada percakapan</div>';
                    }

                    $html .= '</div>';
                    return new \Illuminate\Support\HtmlString($html);
                })
                ->modalSubmitAction(false)
                ->modalCancelActionLabel('Tutup')
                ->visible(fn () => $this->getRecord()->user_id !== null),
        ];
    }
}
