import { Injectable, BadRequestException, ConflictException } from '@nestjs/common';
import { Reservation } from '../models/models';
import { CreateReservationDto } from '../models/dto';
import { availablebikes } from '../movies/movies.service';

@Injectable()
export class AvailableBikes {
  private reservations: Reservation[] = [];

  constructor(private readonly availablebikes: availablebikes) {}

  create(dto: CreateReservationDto): Reservation {
    const { screeningId, seatNumber } = dto;

 
    this.availablebikes.findScreeningById(screeningId);

    const isOccupied = this.reservations.some(
      (r) => r.screeningId === screeningId && r.seatNumber === seatNumber,
    );
    if (isOccupied) {
      throw new ConflictException('The bicicle is not available');
    }


    const uniqueCode = Math.random().toString(36).substring(2, 10).toUpperCase();

    const reservation: Reservation = {
      id: (this.reservations.length + 1).toString(),
      screeningId,
      seatNumber,
      uniqueCode,
    };

    this.reservations.push(reservation);
    return reservation;
  }

  findAll(): Reservation[] {
    return this.reservations;
  }
}
