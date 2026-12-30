
import { describe, it, expect, jest, beforeEach } from "@jest/globals";
import { Types } from "mongoose";

import { InterventionService } from "../../modules/intervention/Intervention.Service.js";
import { InterventionStatus } from "../../modules/intervention/Intervention.model.js";
describe("InterventionService", () => {
  const technicianId = new Types.ObjectId().toString();
  const interventionId = new Types.ObjectId().toString();

  const technician = {
    _id: new Types.ObjectId(technicianId),
    role: "technicien",
    isAvailable: true,
    location: {
      type: "Point",
      coordinates: [-7.5898, 33.5731],
    },
  };

  const intervention = {
    _id: new Types.ObjectId(interventionId),
    status: InterventionStatus.A_PRENDRE_EN_CHARGE,
    technician: null,
    location: {
      type: "Point",
      coordinates: [-7.5898, 33.5731],
    },
  };

  let interventionRepository: any;
  let userRepository: any;
  let siteRepository: any;
  let secteurRepository: any;
  let service: InterventionService;

  beforeEach(() => {
    interventionRepository = {
      findById: jest.fn(),
      findByIdAndTechnician: jest.fn(),
      hasActiveIntervention: jest.fn(),
      acceptIntervention: jest.fn(),
      updateStatus: jest.fn(),
    };

    userRepository = {
      findById: jest.fn(),
      reserveTechnician: jest.fn(),
      setTechnicianAvailability: jest.fn(),
    };

    siteRepository = {};
    secteurRepository = {};

    service = new InterventionService(
      interventionRepository,
      siteRepository,
      secteurRepository,
      userRepository,
    );
  });

  it("should accept an available intervention successfully", async () => {
    interventionRepository.findById.mockResolvedValue(intervention);
    interventionRepository.hasActiveIntervention.mockResolvedValue(false);

    userRepository.findById.mockResolvedValue(technician);
    userRepository.reserveTechnician.mockResolvedValue(technician);

    interventionRepository.acceptIntervention.mockResolvedValue({
      ...intervention,
      status: InterventionStatus.AFFECTEE,
      technician: technicianId,
      history: [
        {
          status: InterventionStatus.AFFECTEE,
          actor: technicianId,
        },
      ],
    });

    const result = await service.acceptIntervention(
      interventionId,
      technicianId,
    );

    expect(result.status).toBe(InterventionStatus.AFFECTEE);
    expect(result.technician).toBe(technicianId);

    expect(userRepository.reserveTechnician).toHaveBeenCalledWith(
      technicianId,
    );

    expect(interventionRepository.acceptIntervention).toHaveBeenCalledWith(
      interventionId,
      technicianId,
    );
  });

  it.each([
    ["unavailable technician", false, false],
    ["technician with an active intervention", true, true],
  ])(
    "should reject an %s",
    async (_scenario, isAvailable, hasActiveIntervention) => {
      userRepository.findById.mockResolvedValue({
        ...technician,
        isAvailable,
      });

      interventionRepository.findById.mockResolvedValue(intervention);

      interventionRepository.hasActiveIntervention.mockResolvedValue(
        hasActiveIntervention,
      );

      await expect(
        service.acceptIntervention(interventionId, technicianId),
      ).rejects.toThrow();

      expect(
        interventionRepository.acceptIntervention,
      ).not.toHaveBeenCalled();
    },
  );

  it("should reject closing an intervention before starting it", async () => {
    const assignedIntervention = {
      ...intervention,
      status: InterventionStatus.AFFECTEE,
      technician: technicianId,
    };

    userRepository.findById.mockResolvedValue(technician);

    interventionRepository.findByIdAndTechnician.mockResolvedValue(
      assignedIntervention,
    );

    await expect(
      service.updateStatus(
        interventionId,
        technicianId,
        InterventionStatus.TERMINEE,
      ),
    ).rejects.toThrow("Invalid status transition");

    expect(interventionRepository.updateStatus).not.toHaveBeenCalled();
  });
});
