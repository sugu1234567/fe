import { Routes } from '@angular/router';
import { Login } from './auth/login';


export default [
        { path: '**', redirectTo: '/notfound' },
        { path: 'login', component: Login}
] as Routes;
