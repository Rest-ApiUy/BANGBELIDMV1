<?php
namespace App\Filament\Mcgg\Resources\WorkerResource\Pages;
use App\Filament\Mcgg\Resources\WorkerResource;
use Filament\Resources\Pages\EditRecord;
class EditWorker extends EditRecord
{
    protected static string $resource = WorkerResource::class;
    protected function getRedirectUrl(): string { return $this->getResource()::getUrl('index'); }
}
