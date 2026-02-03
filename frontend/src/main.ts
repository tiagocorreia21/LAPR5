import  { bootstrapApplication, provideProtractorTestingSupport } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';
import { mergeApplicationConfig } from '@angular/core';

const merged = mergeApplicationConfig(appConfig, {
  providers: [provideProtractorTestingSupport()]
});

bootstrapApplication(App, merged).catch(err => console.error(err));
