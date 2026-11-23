import { ApiProperty } from '@nestjs/swagger';
import { CollarCommandName } from './send-command.dto';

export class CommandAcceptedDTO {
  @ApiProperty({ example: 'cmd_01J9XYZ' })
  commandId!: string;

  @ApiProperty({ example: '4f391ec2-6740-4a8e-a4a1-8c80e719c204' })
  petId!: string;

  @ApiProperty({ example: 'dev_01J9XYZ' })
  deviceId!: string;

  @ApiProperty({ enum: CollarCommandName, example: CollarCommandName.FIND_ME })
  command!: CollarCommandName;

  @ApiProperty({ example: 10 })
  value!: number;

  @ApiProperty({ example: 'pending' })
  status!: string;

  @ApiProperty({ example: '2026-11-23T14:00:00.000Z' })
  createdAt!: string;

  @ApiProperty({ example: '2026-11-23T14:01:00.000Z' })
  expiresAt!: string;
}
