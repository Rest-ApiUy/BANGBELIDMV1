<?php

namespace App\Filament\Mcgg\Resources\JokiPackageResource\Pages;

use App\Filament\Mcgg\Resources\JokiPackageResource;
use Filament\Actions;
use Filament\Resources\Pages\EditRecord;

class EditJokiPackage extends EditRecord
{
    protected static string $resource = JokiPackageResource::class;

    protected function getHeaderActions(): array
    {
        return [
            Actions\DeleteAction::make(),
        ];
    }
}
