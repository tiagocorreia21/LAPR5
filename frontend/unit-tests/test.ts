// This file is required by karma.conf.js and loads recursively all the .spec and framework files

import 'zone.js';
import 'zone.js/testing';
import { getTestBed } from '@angular/core/testing';
import {
  BrowserDynamicTestingModule,
  platformBrowserDynamicTesting
} from '@angular/platform-browser-dynamic/testing';

// First, initialize the Angular testing environment.
getTestBed().initTestEnvironment(
  BrowserDynamicTestingModule,
  platformBrowserDynamicTesting(),
);

// Import all test files from unit-tests folder
import './app/components/sao/sao.spec';
import './app/services/sao/sao-service.spec';
import './app/components/sar/sar.spec';
import './app/services/sar/sar-service.spec';
import './app/components/resources-allocation/resources-allocation.spec';

// Service tests
import './app/services/dock/dock-service.spec';
import './app/services/vessel-type/vessel-type-service.spec';
import './app/services/vessel-record/vessel-record-service.spec';
import './app/services/storage-area/storage-area-service.spec';
import './app/services/staff-management/staff-management-service.spec';
import './app/services/resource-management/resource-management-service.spec';
import './app/services/qualification-management/qualification-management-service.spec';
import './app/services/vessel-visit/vessel-visit-service.spec';
import './app/services/user-management/user-management-service.spec';
import './app/services/operation-plan/operation-plan-service.spec';

