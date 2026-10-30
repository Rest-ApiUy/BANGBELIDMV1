<?php

namespace App\Filament\Mcgg\Resources\JokiPackageResource\Pages;

use App\Filament\Mcgg\Resources\JokiPackageResource;
use Filament\Actions;
use Filament\Resources\Pages\ListRecords;

class ListJokiPackages extends ListRecords
{
    protected static string $resource = JokiPackageResource::class;

    protected function getHeaderActions(): array
    {
        return [
            Actions\CreateAction::make(),
        ];
    }
}
