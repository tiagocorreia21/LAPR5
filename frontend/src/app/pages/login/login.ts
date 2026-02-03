import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LoginButtonComponent } from '../../components/login-button.component';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, LoginButtonComponent],
  templateUrl: './login.html',
  styleUrls: ['./login.scss'],
})
export class Login implements OnInit, OnDestroy {
  ngOnInit(): void {
    try {
      document.body.classList.add('login-no-sidebar');
      console.log('[Login] added login-no-sidebar on body');
      // also add to html as a fallback for some layouts
      try { document.documentElement.classList.add('login-no-sidebar'); } catch {}
    } catch (e) { console.warn('[Login] could not add body class', e); }
  }

  ngOnDestroy(): void {
    try {
      document.body.classList.remove('login-no-sidebar');
      console.log('[Login] removed login-no-sidebar from body');
      try { document.documentElement.classList.remove('login-no-sidebar'); } catch {}
    } catch (e) { console.warn('[Login] could not remove body class', e); }
  }
}
