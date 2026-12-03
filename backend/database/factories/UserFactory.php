<?php

namespace Database\Factories;

use App\Models\Role;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<User>
 */
class UserFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'nom' => fake()->lastName(),
            'prenom' => fake()->firstName(),
            'email' => fake()->unique()->safeEmail(),
            // Mot de passe en clair : le cast `hashed` du modèle le chiffre.
            'password_hash' => 'password',
            'role_id' => Role::query()->firstOrCreate(
                ['code' => 'MEMBRE'],
                ['libelle' => 'Membre de club'],
            )->id,
            'statut' => 'ACTIF',
        ];
    }

    public function suspendu(): static
    {
        return $this->state(fn (array $attributes) => [
            'statut' => 'SUSPENDU',
        ]);
    }
}
