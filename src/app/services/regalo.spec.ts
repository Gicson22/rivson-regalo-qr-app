import { TestBed } from '@angular/core/testing';
import { Regalo } from './regalo';

describe('Regalo', () => {
  let service: Regalo;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Regalo);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
