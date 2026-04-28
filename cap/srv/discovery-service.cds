using { s4a.discovery as db } from '../db/schema';

service DiscoveryService @(path: '/odata/v4/discovery') {
  entity Systems as projection on db.Systems;
}

