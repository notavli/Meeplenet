// Authors: Daniel Martinez, Ahsan Shabbir, Emiliano Carrizo

import { Component, Input } from '@angular/core';
import { Game } from '../../../models/game';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-games-suggestions',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './games-suggestions.component.html',
  styleUrl: './games-suggestions.component.css'
})
export class GamesSuggestionsComponent {
  //Componen variavble
  @Input() game: Game | undefined;
  
}
