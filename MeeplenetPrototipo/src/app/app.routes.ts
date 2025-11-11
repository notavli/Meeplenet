import { Routes } from '@angular/router';
import { UserProfileComponent } from './components/usersviews/user-profile/user-profile.component';
import { GameListComponent } from './components/admin-components/game-list/game-list.component';
import { EditGameComponent } from './components/admin-components/edit-game/edit-game.component';
import { CreateGameComponent } from './components/admin-components/create-game/create-game.component';
import { NavbarAdminComponent } from './components/admin-components/navbar-admin/navbar-admin.component';
import { UserProfileEditComponent } from './components/usersviews/user-profile-edit/user-profile-edit.component';
import { CollectionsViewComponent } from './components/usersviews/collections-view/collections-view.component';
import { FavouritesViewComponent } from './components/usersviews/favourites-view/favourites-view.component';
import { WishlistViewComponent } from './components/usersviews/wishlist-view/wishlist-view.component';
import { SessionsViewComponent } from './components/usersviews/sessions-view/sessions-view.component';
import { UserListComponent } from './components/admin-components/user-list/user-list.component';
import { EditUserComponent } from './components/admin-components/edit-user/edit-user.component';
import { GestionBlogsComponent } from './components/admin-components/gestion-blogs/gestion-blogs.component';
import { CreateUserComponent } from './components/admin-components/create-user/create-user.component';
import { GameFileComponent } from './components/usersviews/game-file/game-file.component';
import { RegisterComponent } from './components/register/register.component';
import { LoginComponent } from './components/login/login.component';
import { FriendProfileComponent } from './components/friend-profile/friend-profile.component';
import { GamesComponent } from './components/usersviews/games/games.component';
import { ReviewFormComponent } from './components/review-form/review-form.component';
import { ForgotPasswordComponent } from './components/forgot-password/forgot-password.component';
import { NewsListComponent } from './components/admin-components/news-list/news-list.component';
import { EditNewsComponent } from './components/admin-components/edit-news/edit-news.component';
import { ResetPasswordComponent } from './components/reset-password/reset-password.component';
import { UserFollowsListComponent } from './components/usersviews/user-follows-list/user-follows-list.component';


import { NotificationsComponent } from './components/notifications/notifications.component';
import { HomeComponent } from './components/home/home.component';
import { BlogMainComponent } from './components/usersviews/blog-main/blog-main.component';
import { NewFileComponent } from './components/usersviews/new-file/new-file.component';
import { SessionCreateComponent } from './components/session-create/session-create.component';
import { SessionsEditComponent } from './components/sessions-edit/sessions-edit.component';
import { Page404Component } from './components/page404/page404.component';

import { AuthGuard } from './components/guards/auth.guard';
import { ContactFormComponent } from './components/contact-form/contact-form.component';
import { SessionsListComponent } from './components/admin-components/sessions-list/sessions-list.component';
import { QuienesSomosComponent } from './components/quienes-somos/quienes-somos.component';
export const routes: Routes = [
  // User Components

  { path: 'miPerfil/:id', component: UserProfileComponent, canActivate: [AuthGuard] },
  { path: 'editProfile', component: UserProfileEditComponent, canActivate: [AuthGuard] },
  { path: 'juegos', component: GamesComponent, canActivate: [AuthGuard] },
  { path: 'fichaDelJuego/:id', component: GameFileComponent, canActivate: [AuthGuard] },
  { path: 'colección', component: CollectionsViewComponent, canActivate: [AuthGuard] },
  { path: 'favoritos', component: FavouritesViewComponent, canActivate: [AuthGuard] },
  { path: 'deseados', component: WishlistViewComponent, canActivate: [AuthGuard] },
  { path: 'sessions', component: SessionsViewComponent, canActivate: [AuthGuard] },
  { path: 'perfil/:id', component: FriendProfileComponent, canActivate: [AuthGuard] },
  { path: 'seguidores/:id', component: UserFollowsListComponent, canActivate: [AuthGuard] },
  { path: 'blog', component: BlogMainComponent, canActivate: [AuthGuard] },
  { path: 'news/:id', component: NewFileComponent, canActivate: [AuthGuard] },
  { path: 'admin', component: NavbarAdminComponent, canActivate: [AuthGuard] },
  { path: 'juegosLista', component: GameListComponent, canActivate: [AuthGuard] },
  { path: 'juegosLista/editar/:id', component: EditGameComponent, canActivate: [AuthGuard] },
  { path: 'crearJuego', component: CreateGameComponent, canActivate: [AuthGuard] },
  { path: 'usuariosLista/editar/:id', component: EditUserComponent, canActivate: [AuthGuard] },
  { path: 'crearUser', component: CreateUserComponent, canActivate: [AuthGuard] },
  { path: 'usuariosLista', component: UserListComponent, canActivate: [AuthGuard] },
  { path: 'listaSesiones', component: SessionsListComponent, canActivate: [AuthGuard] },
  { path: 'newsLista', component: NewsListComponent, canActivate: [AuthGuard] },
  { path: 'publicarNoticia', component: GestionBlogsComponent, canActivate: [AuthGuard] },
  { path: 'newsLista/editar/:id', component: EditNewsComponent, canActivate: [AuthGuard] },
  { path: 'notifications', component: NotificationsComponent, canActivate: [AuthGuard] },
  { path: 'sessions/create', component: SessionCreateComponent, canActivate: [AuthGuard] },
  { path: 'sessions/edit/:id', component: SessionsEditComponent, canActivate: [AuthGuard] },
  { path: 'formularioContacto', component: ContactFormComponent},
  { path: 'login', component: LoginComponent },
  { path: 'home', component: HomeComponent },
  { path: 'quienesSomos', component: QuienesSomosComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'forgot', component: ForgotPasswordComponent },
  { path: 'reset-password', component: ResetPasswordComponent },
  { path: '', component: HomeComponent },
  { path: '**', component: Page404Component }



];
