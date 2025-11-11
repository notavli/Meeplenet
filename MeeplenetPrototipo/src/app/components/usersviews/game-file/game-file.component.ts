import { Component, OnInit, ViewChild } from '@angular/core';
import { GameService } from '../../../services/game.service';
import { ActivatedRoute } from '@angular/router';
import { Game} from '../../../models/game';
import { LoadingComponent } from "../../layouts/loading/loading.component";
import { GamesSuggestionsComponent } from "../games-suggestions/games-suggestions.component";
import { NgxPaginationModule } from 'ngx-pagination';
import { CollectionService } from '../../../services/collection.service';
import { forkJoin } from 'rxjs';
import { FavouritesService } from '../../../services/favourites.service';
import { WishlistService } from '../../../services/wishlist.service';
import { NotificationsComponent } from "../../layouts/notifications/notifications.component";
import { NgClass } from '@angular/common';
import { UserService } from '../../../services/user.service';
import { User } from '../../../models/user';
import { ReviewFormComponent } from '../../review-form/review-form.component';
import { GamesReviewsComponent } from '../../games-reviews/games-reviews.component';
import { FormsModule } from '@angular/forms'; 
@Component({
  selector: 'app-game-file',
  standalone: true,
  imports: [
    FormsModule,
    LoadingComponent,
    GamesSuggestionsComponent,
    NgxPaginationModule,
    NotificationsComponent,
    NgClass,
    ReviewFormComponent,
    GamesReviewsComponent
],
  templateUrl: './game-file.component.html',
  styleUrl: './game-file.component.css'
})
export class GameFileComponent implements OnInit{
  @ViewChild(NotificationsComponent) modal!: NotificationsComponent;

  // PAGINATION
  currentPage: number = 1;
  itemsPerPage: number = 6;

  // USER
  currentUser!: User | null;

  // GAME
  game!: Game | null;

  // LOADING
  isLoading = true;
  
  // SUGGESTIONS
  suggestions!: Game[] | [];

  // COLLECTION
  userCollection!: Game[] | [];
  collectionAdded!: boolean;
  collectionLoading: boolean = false;
  
  // FAVOURITES
  userFavourites!: Game[] | [];
  favouritesAdded!: boolean;
  favouritesLoading: boolean = false;
  
  // WISHLIST
  userWishlist!: Game[] | [];
  wishlistAdded!: boolean;
  wishlistLoading: boolean = false;

  recommendLoading: boolean = false;
followersAndFollowing: any = null;
selectedReceiverId: number | null = null;
recommendationMessage: string = '';
  selectedGameId: number | null = null;
  selectedGameName: string | null = null;
  constructor(
    private route: ActivatedRoute, 
    private userService: UserService,
    private gameService: GameService,
    private collectionService: CollectionService,
    private favouritesService: FavouritesService,
    private wishlistService: WishlistService
  ){}

  ngOnInit(): void { 
    this.currentUser = this.userService.getCurrentUser();
    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) {
        this.loadLists(+id);
        this.getGame(+id);
      }
    });
  }

  getGame(id: number)
  {
    this.isLoading = true;
    this.gameService.getGameById(id).subscribe({
      next: game => {
        this.game = game;
        console.log('Juego: ', game);
        if (this.game?.category_id) {
          this.getSuggestions(this.game.category_id);
        } else {
          // Si no tiene categoría, simplemente deja de cargar
          this.isLoading = false;
          console.warn('El juego no tiene categoría asignada');
        }
      },
      error: err => {
        console.error('Se produjo un error', err);
        this.isLoading = false;
      },
      complete: () => console.log('Tarea finalizada. Juego cargado correctamente')
    });
  }
  

  getSuggestions(id: number)
  {
    this.gameService.getGamesByCategory(id).subscribe({
      next: res => {
        const filteredSuggestions: Game[] = res.data;
        this.suggestions = filteredSuggestions.filter(item => item.id !== this.game?.id);
        console.log('Sugerencias: ', this.suggestions);  
      },
      error: err => console.error('Se produjo un error', err),
      complete: () => {
        console.log('Tarea finalizada. Juegos por categoria cargados');
        this.isLoading = false;
      },
    })
  }

  loadLists(id: number)
  {
    forkJoin({
      collection: this.collectionService.getUserCollection(this.currentUser?.id),
      favourites: this.favouritesService.getUserFavourites(this.currentUser?.id),
      wishlist: this.wishlistService.getUserWishlist(this.currentUser?.id)
    }).subscribe({
      next: ({collection, favourites, wishlist}) => {
        this.userCollection = Array.isArray(collection) ? collection : [];
        this.userFavourites = Array.isArray(favourites) ? favourites : [];
        this.userWishlist = Array.isArray(wishlist) ? wishlist : [];
        this.collectionAdded = this.isGameInList(this.userCollection, id);
        this.favouritesAdded = this.isGameInList(this.userFavourites, id);
        this.wishlistAdded = this.isGameInList(this.userWishlist, id);
        console.log('En coleccion: ', this.collectionAdded, ', En favoritos: ', this.favouritesAdded, ', En wishlist: ', this.wishlistAdded)
      },
      error: err => console.error('Error al cargar los datos', err)
    })
  }

  addOrRemoveFromCollection(id: number) {
    if (this.collectionLoading) return;
    this.collectionLoading = true;
    
    const isAdding = !this.isGameInList(this.userCollection, id);
    this.collectionAdded = !this.collectionAdded;
    this.showModal(isAdding ? 'Juego agregado correctamente' : 'Juego removido correctamente', isAdding ? 'success' : 'error');
  
    const operation$ = isAdding
      ? this.collectionService.addGameToCollection(this.currentUser?.id, id)
      : this.collectionService.removeGameFromCollection(this.currentUser?.id, id);
  
    operation$.subscribe({
      next: () => {
        this.collectionService.getUserCollection(this.currentUser?.id).subscribe({
          next: (games) => {
            this.userCollection = Array.isArray(games) ? games : [];
          },
          error: (err) => {
            console.error('Error al obtener la colección actualizada', err);
            this.showModal('Hubo un error al actualizar la colección', 'error');
          },
            complete: () => this.collectionLoading = false
        });
      },
      error: (err) => {
        console.error('Error al realizar la operación de colección', err);
        this.showModal('Hubo un error al actualizar la colección', 'error');
      }
    });
  }
  
  addOrRemoveFromFavourites(id: number) {
    if (this.favouritesLoading) return;
    this.favouritesLoading = true;

    const isAdding = !this.isGameInList(this.userFavourites, id);
    this.favouritesAdded = !this.favouritesAdded;
    this.showModal(isAdding ? 'Juego agregado correctamente' : 'Juego removido correctamente', isAdding ? 'success' : 'error');
  
    const operation$ = isAdding
      ? this.favouritesService.addGameToFavourites(this.currentUser?.id, id)
      : this.favouritesService.removeGameFromFavourites(this.currentUser?.id, id);
  
    operation$.subscribe({
      next: () => {
        this.favouritesService.getUserFavourites(this.currentUser?.id).subscribe({
          next: (games) => {
            this.userFavourites = Array.isArray(games) ? games : [];
          },
          error: (err) => {
            console.error('Error al obtener los favoritos actualizados', err);
            this.showModal('Hubo un error al actualizar favoritos', 'error');
          },
          complete: () => this.favouritesLoading = false
        });
      },
      error: (err) => {
        console.error('Error al realizar la operación de favoritos', err);
        this.showModal('Hubo un error al actualizar los favoritos', 'error');
      }
    });
  }
  

  addOrRemoveFromWishlist(id: number) {
    if (this.wishlistLoading) return;
    this.wishlistLoading = true;

    const isAdding = !this.isGameInList(this.userWishlist, id);
    this.wishlistAdded = !this.wishlistAdded;
    this.showModal(isAdding ? 'Juego agregado correctamente' : 'Juego removido correctamente', isAdding ? 'success' : 'error');
  
    const operation$ = isAdding
      ? this.wishlistService.addGameToWishlist(this.currentUser?.id, id)
      : this.wishlistService.removeGameFromWishlist(this.currentUser?.id, id);
  
    operation$.subscribe({
      next: () => {
        this.wishlistService.getUserWishlist(this.currentUser?.id).subscribe({
          next: (games) => {
            this.userWishlist = Array.isArray(games) ? games : [];
          },
          error: (err) => {
            console.error('Error al obtener los deseados actualizados', err);
            this.showModal('Hubo un error al actualizar los deseados', 'error');
          },
          complete: () => this.wishlistLoading = false
        });
      },
      error: (err) => {
        console.error('Error al realizar la operación de deseados', err);
        this.showModal('Hubo un error al actualizar los deseados', 'error');
      }
    });
  }
  

  showModal(message: string, type: 'success' | 'error' | 'info') {
    this.modal.show(message, type);
  }

  private isGameInList(list: Game[], id: number): boolean {
    return list.some(game => game.id === id);
  }
// En tu componente Angular
openRecommendationModal(gameId: number, gameName: string) {
  // Iniciamos la carga y asignamos el juego
  this.recommendLoading = true;
  this.selectedGameId = gameId;
  this.selectedGameName = gameName;
  
  // Llamada al servicio para obtener seguidores y seguidos
  this.gameService.getFollowersAndFollowing().subscribe({
    next: (data) => {
      console.log('Datos recibidos:', data);
      
      // Asignación correcta al objeto
      this.followersAndFollowing = {
        seguidos: data.seguidos || [],
        seguidores: data.seguidores || []
      };
      
      // Cuando los datos están listos, se muestra el modal
      this.recommendLoading = false;
    },
    error: (err) => {
      console.error('Error completo:', err);
      this.showModal(`Error: ${err.error?.error || 'Error al cargar contactos'}`, 'error');
      this.recommendLoading = false;
    }
  });
}


sendRecommendation() {
  if (!this.selectedReceiverId || !this.game) return;
  
  this.recommendLoading = true;

  this.gameService.sendRecommendation(
    this.game.id,
    this.selectedReceiverId,
    this.recommendationMessage
  ).subscribe({
    next: (response) => {
      this.showModal('Recomendación enviada con éxito', 'success');

      // Limpieza de formulario
      this.recommendationMessage = '';
      this.selectedReceiverId = null;

      // Cerrar el modal
      this.followersAndFollowing = null;

      this.recommendLoading = false;
    },
    error: (error) => {
      console.error('Error al enviar recomendación', error);
      this.showModal('Error al enviar recomendación', 'error');
      this.recommendLoading = false;
    }
  });
  
}
closeModal() {
  this.followersAndFollowing = null;
}
}
