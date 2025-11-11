import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { CollectionService } from '../../../services/collection.service';
import { FavouritesService } from '../../../services/favourites.service';
import { WishlistService } from '../../../services/wishlist.service';
import { RouterLink } from '@angular/router';
import { Game } from '../../../models/game';
import { User } from '../../../models/user';
import { NgClass } from '@angular/common';

@Component({
  selector: 'app-user-profile-top3',
  standalone: true,
  imports: [RouterLink, NgClass],
  templateUrl: './user-profile-top3.component.html',
  styleUrl: './user-profile-top3.component.css'
})
export class UserProfileTop3Component implements OnChanges {
  currentUser: User | null = null;
  activeTab: 'colección' | 'favoritos' | 'deseados' = 'colección';
  top3collection: Game[] = [];
  top3favourites: Game[] = [];
  top3wishlist: Game[] = [];
  @Input() userId!: number;

  errorMessage = '';
  @Input() isLoading: boolean = true; 
  @Output() loadingComplete: EventEmitter<void> = new EventEmitter<void>();

  constructor(
    private collectionService: CollectionService, 
    private favouritesService: FavouritesService,
    private wishlistService: WishlistService
  ){}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['userId'] && changes['userId'].currentValue) {
      this.loadData();
    }
  }

  loadData() {
        let collection: Game[] = [];
        this.collectionService.getUserCollection(this.userId).subscribe({
          next: games => {
            collection = games;
          },
          error: err => {
            console.error('Error al cargar la colección', err);
            this.errorMessage = 'No se pudo cargar la colección, Intente más tarde';
          },
          complete: () => {
            console.log('Tarea finalizada. Colección cargada');
            if (Array.isArray(collection) && collection.length > 0) {
              this.top3collection = this.getRandomGames(collection, 3);
            } else {
              this.top3collection = [];
            }
            this.loadingComplete.emit();
          }
        })
        let favourites: Game[] = [];
        this.favouritesService.getUserFavourites(this.userId).subscribe({
          next: games => {
            favourites = games;
          },
          error: err => {
            console.error('Error al cargar los favoritos', err);
            this.errorMessage = 'No se pudieron cargar los favoritos, Intente más tarde';
          },
          complete: () => {
            console.log('Tarea finalizada. Todos los favoritos cargados');
            if (Array.isArray(favourites) && favourites.length > 0) {
              this.top3favourites = this.getRandomGames(favourites, 3);
            } else {
              this.top3favourites = [];
            }
            this.loadingComplete.emit();
          }
        })
        let wishlist: Game[] = [];
        this.wishlistService.getUserWishlist(this.userId).subscribe({
          next: games => {
            wishlist = games;
          },
          error: err => {
            console.error('Error al cargar los deseados', err);
            this.errorMessage = 'No se pudieron cargar los deseados, Intente más tarde';
          },
          complete: () => {
            console.log('Tarea finalizada. Todos los deseados cargados');
            if (Array.isArray(wishlist) && wishlist.length > 0) {
              this.top3wishlist = this.getRandomGames(wishlist, 3);
            } else {
              this.top3wishlist = [];
            }
            this.loadingComplete.emit();
          }
        })
  }

  /**
   * Returns a game's rating in stars
   * @param rating 
   * @returns Number Array
   */
  getRatingStars(rating: number): number[]
  {
    const stars = Math.round(rating);
    return Array(stars).fill(0);
  }

  /**
   * Returns 3 random games from any user list
   * @param arr 
   * @param count 
   * @returns Game Array
   */
  getRandomGames(arr: Game[], count: number): Game[] | []
  {
    const randomGames = [...arr].sort(() => Math.random() - 0.5);
    return randomGames.slice(0, count);
  }

  setActiveTab(tab: 'colección' | 'favoritos' | 'deseados'): void{
    if (this.activeTab !== tab) {
      this.activeTab = tab;
    }
  }
}
