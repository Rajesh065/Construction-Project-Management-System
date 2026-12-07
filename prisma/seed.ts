import { PrismaClient, Role, ProjectPhase, QuoteType, QuoteStatus } from "@prisma/client";
import { hashPassword } from "../src/lib/crypto";
import { calculateBoqTotals } from "../src/lib/boq";

const prisma = new PrismaClient();

export async function seedDatabase() {
  // Clean existing data in dependency order
  await prisma.auditLog.deleteMany();
  await prisma.devOutbox.deleteMany();
  await prisma.supportTicket.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.handoverMilestone.deleteMany();
  await prisma.savedSite.deleteMany();
  await prisma.punchListTask.deleteMany();
  await prisma.quoteLineItem.deleteMany();
  await prisma.quote.deleteMany();
  await prisma.dailyFieldLog.deleteMany();
  await prisma.rfi.deleteMany();
  await prisma.phaseStageEvent.deleteMany();
  await prisma.project.deleteMany();
  await prisma.subcontractor.deleteMany();
  await prisma.promoCode.deleteMany();
  await prisma.platformConfig.deleteMany();
  await prisma.session.deleteMany();
  await prisma.user.deleteMany();
  await prisma.clientOrganization.deleteMany();
  await prisma.regionalZone.deleteMany();

  // 1. Regional Zones
  const zoneNE = await prisma.regionalZone.create({
    data: {
      code: "ZONE-NE",
      name: "Northeast Metro Corridor",
      region: "New York / Boston",
      budgetCap: 48000000,
      isActive: true,
    },
  });

  const zoneSW = await prisma.regionalZone.create({
    data: {
      code: "ZONE-SW",
      name: "Southwest Industrial Basin",
      region: "Austin / Phoenix",
      budgetCap: 36500000,
      isActive: true,
    },
  });

  const zoneMW = await prisma.regionalZone.create({
    data: {
      code: "ZONE-MW",
      name: "Midwest Logistics & Transit",
      region: "Chicago / Columbus",
      budgetCap: 29000000,
      isActive: true,
    },
  });

  // 2. Client Organizations
  const orgMeridian = await prisma.clientOrganization.create({
    data: {
      name: "Meridian Civic Properties LLC",
      industry: "Commercial & Mixed-Use",
      contactEmail: "procurement@meridiancivic.com",
      contactPhone: "+1 (212) 555-0148",
      address: "420 Lexington Ave, Suite 1800, New York, NY",
      taxId: "US-EIN-84-2910482",
      zoneId: zoneNE.id,
    },
  });

  const orgHelios = await prisma.clientOrganization.create({
    data: {
      name: "Helios Semiconductor Fab Corp",
      industry: "Heavy Industrial & Cleanroom",
      contactEmail: "facilities@heliosfab.io",
      contactPhone: "+1 (512) 555-0192",
      address: "9100 Silicon Way, Austin, TX",
      taxId: "US-EIN-74-9931024",
      zoneId: zoneSW.id,
    },
  });

  // 3. Users (All 5 Roles + Secondary Users for Scoping Tests)
  const demoPasswordHash = hashPassword("Password123!");

  const ownerUser = await prisma.user.create({
    data: {
      email: "owner@apexbuild.io",
      name: "Marcus Vance",
      passwordHash: demoPasswordHash,
      role: Role.OWNER,
      title: "Principal Contractor & Managing Partner",
      phone: "+1 (212) 555-0101",
      emailVerified: true,
      isActive: true,
    },
  });

  const adminUser = await prisma.user.create({
    data: {
      email: "admin@apexbuild.io",
      name: "Elena Rostova",
      passwordHash: demoPasswordHash,
      role: Role.ADMIN,
      title: "VP of Project Controls & Compliance",
      phone: "+1 (212) 555-0102",
      emailVerified: true,
      isActive: true,
    },
  });

  const managerNE = await prisma.user.create({
    data: {
      email: "manager@apexbuild.io",
      name: "David Thorne",
      passwordHash: demoPasswordHash,
      role: Role.MANAGER,
      title: "Regional Project Manager (NE)",
      phone: "+1 (212) 555-0103",
      emailVerified: true,
      isActive: true,
      zoneId: zoneNE.id,
    },
  });

  const managerSW = await prisma.user.create({
    data: {
      email: "manager.sw@apexbuild.io",
      name: "Sofia Alvarez",
      passwordHash: demoPasswordHash,
      role: Role.MANAGER,
      title: "Regional Project Manager (SW)",
      phone: "+1 (512) 555-0104",
      emailVerified: true,
      isActive: true,
      zoneId: zoneSW.id,
    },
  });

  const engineerNE = await prisma.user.create({
    data: {
      email: "engineer@apexbuild.io",
      name: "Liam O'Connor",
      passwordHash: demoPasswordHash,
      role: Role.ENGINEER,
      title: "Lead Site Superintendent",
      phone: "+1 (212) 555-0105",
      emailVerified: true,
      isActive: true,
      zoneId: zoneNE.id,
    },
  });

  const engineerSW = await prisma.user.create({
    data: {
      email: "engineer.sw@apexbuild.io",
      name: "Priya Nair",
      passwordHash: demoPasswordHash,
      role: Role.ENGINEER,
      title: "Senior Field Engineer",
      phone: "+1 (512) 555-0106",
      emailVerified: true,
      isActive: true,
      zoneId: zoneSW.id,
    },
  });

  const clientMeridian = await prisma.user.create({
    data: {
      email: "client@apexbuild.io",
      name: "Claire Sterling",
      passwordHash: demoPasswordHash,
      role: Role.CLIENT,
      title: "Director of Capital Projects",
      phone: "+1 (212) 555-0107",
      emailVerified: true,
      isActive: true,
      zoneId: zoneNE.id,
      organizationId: orgMeridian.id,
    },
  });

  const clientHelios = await prisma.user.create({
    data: {
      email: "client.helios@apexbuild.io",
      name: "Kenji Takahashi",
      passwordHash: demoPasswordHash,
      role: Role.CLIENT,
      title: "VP of Facilities Engineering",
      phone: "+1 (512) 555-0108",
      emailVerified: true,
      isActive: true,
      zoneId: zoneSW.id,
      organizationId: orgHelios.id,
    },
  });

  // 4. Platform Config
  await prisma.platformConfig.createMany({
    data: [
      {
        key: "DEFAULT_TAX_RATE",
        value: "8.25",
        description: "Standard regional construction materials & labor tax rate (%)",
      },
      {
        key: "DEFAULT_RETENTION_RATE",
        value: "10.0",
        description: "Standard contract retention holdback percentage (%)",
      },
      {
        key: "PLATFORM_COMMISSION_RATE",
        value: "2.5",
        description: "Principal contractor management & escrow fee (%)",
      },
      {
        key: "MAX_DISCOUNT_CAP_PCT",
        value: "20.0",
        description: "Maximum allowed contract/promo discount cap (%)",
      },
      {
        key: "MARGIN_TARGET_PCT",
        value: "14.5",
        description: "Portfolio gross margin target (%)",
      },
    ],
  });

  // 5. Promo / Contract Codes
  await prisma.promoCode.createMany({
    data: [
      {
        code: "CIVIL10",
        description: "10% Preferred Partner Civil Works Discount (up to $25,000)",
        discountPct: 10,
        maxDiscount: 25000,
        minSubtotal: 10000,
        active: true,
      },
      {
        code: "STEEL15",
        description: "15% Structural Steel Bulk Procurement Credit (up to $40,000)",
        discountPct: 15,
        maxDiscount: 40000,
        minSubtotal: 50000,
        active: true,
      },
      {
        code: "EARLYDRAW5",
        description: "5% Early Milestone Draw Incentive (up to $12,000)",
        discountPct: 5,
        maxDiscount: 12000,
        minSubtotal: 5000,
        active: true,
      },
      {
        code: "EXPIRED20",
        description: "Expired FY25 Q1 Promo",
        discountPct: 20,
        maxDiscount: 50000,
        minSubtotal: 1000,
        active: false,
      },
    ],
  });

  // 6. Subcontractors
  await prisma.subcontractor.createMany({
    data: [
      {
        name: "Ironclad Structural Steel Co.",
        trade: "Structural Steel & Rigging",
        licenseNumber: "LIC-NY-99412",
        contactEmail: "dispatch@ironcladsteel.com",
        rating: 4.9,
        complianceStatus: "VERIFIED",
        isApproved: true,
        zoneId: zoneNE.id,
      },
      {
        name: "Vanguard MEP Systems Inc.",
        trade: "HVAC, Electrical & Plumbing",
        licenseNumber: "LIC-NY-77310",
        contactEmail: "bids@vanguardmep.com",
        rating: 4.7,
        complianceStatus: "VERIFIED",
        isApproved: true,
        zoneId: zoneNE.id,
      },
      {
        name: "FoundationCore Geotech",
        trade: "Deep Foundations & Piling",
        licenseNumber: "LIC-TX-55201",
        contactEmail: "ops@foundationcore.io",
        rating: 4.8,
        complianceStatus: "VERIFIED",
        isApproved: true,
        zoneId: zoneSW.id,
      },
      {
        name: "SunBelt Concrete & Precast",
        trade: "Ready-Mix & Precast Panels",
        licenseNumber: "LIC-TX-44108",
        contactEmail: "orders@sunbeltconcrete.com",
        rating: 4.3,
        complianceStatus: "PENDING_AUDIT",
        isApproved: false,
        zoneId: zoneSW.id,
      },
      {
        name: "GreatLakes Glazing & Curtainwall",
        trade: "Facade & Envelope",
        licenseNumber: "LIC-IL-31094",
        contactEmail: "estimating@greatlakesglaze.com",
        rating: 4.6,
        complianceStatus: "VERIFIED",
        isApproved: true,
        zoneId: zoneMW.id,
      },
    ],
  });

  // 7. Construction Projects
  const proj1 = await prisma.project.create({
    data: {
      code: "PRJ-2026-101",
      title: "Hudson Yards Commercial Tower Annex",
      description:
        "18-story steel-frame commercial office annex with seismic braced-frame core, curtainwall facade, and LEED Gold MEP systems.",
      sector: "Commercial High-Rise",
      phase: ProjectPhase.STRUCTURAL,
      address: "550 W 34th St, New York, NY 10001",
      contractValue: 18500000,
      budgetSpent: 11240000,
      retentionRate: 10,
      progressPct: 68,
      startDate: new Date("2026-01-15"),
      targetEndDate: new Date("2027-04-30"),
      zoneId: zoneNE.id,
      clientId: clientMeridian.id,
      clientOrgId: orgMeridian.id,
      engineerId: engineerNE.id,
      managerId: managerNE.id,
    },
  });

  const proj2 = await prisma.project.create({
    data: {
      code: "PRJ-2026-102",
      title: "East River Transit Concourse Upgrade",
      description:
        "Underground concourse structural reinforcement, waterproofing membrane, and high-capacity passenger circulation systems.",
      sector: "Heavy Civil & Transit",
      phase: ProjectPhase.FOUNDATION,
      address: "110 FDR Service Rd, New York, NY 10009",
      contractValue: 12400000,
      budgetSpent: 5120000,
      retentionRate: 10,
      progressPct: 44,
      startDate: new Date("2026-03-01"),
      targetEndDate: new Date("2027-08-15"),
      zoneId: zoneNE.id,
      clientId: clientMeridian.id,
      clientOrgId: orgMeridian.id,
      engineerId: engineerNE.id,
      managerId: managerNE.id,
    },
  });

  const proj3 = await prisma.project.create({
    data: {
      code: "PRJ-2026-201",
      title: "Helios Fab-4 Cleanroom Expansion",
      description:
        "ISO Class-5 semiconductor cleanroom bay, vibration-isolated waffle slab foundation, and ultra-pure water piping.",
      sector: "Industrial & Cleanroom",
      phase: ProjectPhase.MEP_FINISHING,
      address: "9100 Silicon Way, Austin, TX 78744",
      contractValue: 22000000,
      budgetSpent: 18950000,
      retentionRate: 8,
      progressPct: 88,
      startDate: new Date("2025-09-10"),
      targetEndDate: new Date("2027-01-31"),
      zoneId: zoneSW.id,
      clientId: clientHelios.id,
      clientOrgId: orgHelios.id,
      engineerId: engineerSW.id,
      managerId: managerSW.id,
    },
  });

  const proj4 = await prisma.project.create({
    data: {
      code: "PRJ-2026-202",
      title: "Mesa Ridge Substation & Battery Yard",
      description:
        "High-voltage 138kV substation pad, perimeter blast walls, and utility-scale BESS concrete foundations.",
      sector: "Energy & Infrastructure",
      phase: ProjectPhase.PERMITTING,
      address: "4400 E Baseline Rd, Phoenix, AZ 85042",
      contractValue: 7800000,
      budgetSpent: 1450000,
      retentionRate: 10,
      progressPct: 24,
      startDate: new Date("2026-06-01"),
      targetEndDate: new Date("2027-09-30"),
      zoneId: zoneSW.id,
      clientId: clientHelios.id,
      clientOrgId: orgHelios.id,
      engineerId: engineerSW.id,
      managerId: managerSW.id,
    },
  });

  // 8. Phase Stage Events
  await prisma.phaseStageEvent.createMany({
    data: [
      {
        projectId: proj1.id,
        fromPhase: ProjectPhase.PLANNING,
        toPhase: ProjectPhase.PERMITTING,
        notes: "DOB architectural & structural drawings stamped and filed.",
        actorId: managerNE.id,
      },
      {
        projectId: proj1.id,
        fromPhase: ProjectPhase.PERMITTING,
        toPhase: ProjectPhase.FOUNDATION,
        notes: "Caisson drilling and mat foundation pour completed.",
        actorId: engineerNE.id,
      },
      {
        projectId: proj1.id,
        fromPhase: ProjectPhase.FOUNDATION,
        toPhase: ProjectPhase.STRUCTURAL,
        notes: "Core shear walls cured to 6,500 psi; steel erection active through L12.",
        actorId: engineerNE.id,
      },
      {
        projectId: proj3.id,
        fromPhase: ProjectPhase.STRUCTURAL,
        toPhase: ProjectPhase.MEP_FINISHING,
        notes: "Roof trusses topped out; cleanroom HEPA ductwork & UPW loops underway.",
        actorId: engineerSW.id,
      },
    ],
  });

  // 9. RFIs
  await prisma.rfi.createMany({
    data: [
      {
        projectId: proj1.id,
        code: "RFI-101-014",
        subject: "Level 12 Curtainwall Embed Plate Tolerance",
        question:
          "West elevation spandrel beam shows 18mm camber variance at Grid C-4. Confirm shim pack detail before glazing anchor torque.",
        response: "Approved 20mm A36 beveled shim pack per Structural Detail S-402.",
        priority: "HIGH",
        status: "ANSWERED",
        authorId: engineerNE.id,
        assigneeId: managerNE.id,
      },
      {
        projectId: proj1.id,
        code: "RFI-101-015",
        subject: "Fireproofing Thickness on Transfer Girder G-8",
        question:
          "Confirm UL assembly rating (2-hr vs 3-hr) for spray-applied fireproofing on Level 4 transfer girder.",
        priority: "CRITICAL",
        status: "OPEN",
        authorId: engineerNE.id,
        assigneeId: managerNE.id,
      },
      {
        projectId: proj3.id,
        code: "RFI-201-009",
        subject: "Cleanroom Subfloor Pedestal Grounding Grid",
        question: "Verify copper strap bonding interval at bay 3 expansion joint.",
        priority: "MEDIUM",
        status: "OPEN",
        authorId: engineerSW.id,
        assigneeId: managerSW.id,
      },
    ],
  });

  // 10. Daily Field & Safety Logs
  await prisma.dailyFieldLog.createMany({
    data: [
      {
        projectId: proj1.id,
        weather: "Clear, 54°F, Wind 8 kt NW",
        crewCount: 64,
        safetyScore: 98,
        incidentsCount: 0,
        summary:
          "Erected 14 structural steel columns on Levels 11-12. Crane #2 completed 28 picks. Daily toolbox talk covered fall-arrest tie-off points.",
        hazardsNoted: "High-wind gust watch above L14; anemometer monitored hourly.",
        authorId: engineerNE.id,
      },
      {
        projectId: proj1.id,
        weather: "Overcast, 49°F, Light Rain AM",
        crewCount: 52,
        safetyScore: 96,
        incidentsCount: 0,
        summary:
          "Metal decking welding on Level 10 and fireproofing prep on Level 7. Slip mats deployed at hoist gate.",
        hazardsNoted: "Wet deck surfaces on L10; welding paused 45 mins during morning drizzle.",
        authorId: engineerNE.id,
      },
      {
        projectId: proj3.id,
        weather: "Sunny, 78°F, Dry",
        crewCount: 48,
        safetyScore: 99,
        incidentsCount: 0,
        summary:
          "Pressure-tested UPW orbital welds in Bay 2 at 120 PSI with zero leaks. Cleanroom gowning protocol enforced.",
        authorId: engineerSW.id,
      },
    ],
  });

  // 11. BOQ Quotes & Line Items
  const boq1 = calculateBoqTotals(
    [
      {
        category: "Structural Steel",
        description: "ASTM A992 Wide-Flange Columns & Girders (L13-L15)",
        unit: "TON",
        quantity: 145,
        unitPrice: 3200,
      },
      {
        category: "Metal Decking",
        description: "3-inch 18ga Composite Galvanized Steel Floor Deck",
        unit: "SQFT",
        quantity: 28000,
        unitPrice: 7.5,
      },
      {
        category: "Crane & Hoisting",
        description: "Tower Crane Operator & Rigging Crew Allocation (Month 7)",
        unit: "MONTH",
        quantity: 1,
        unitPrice: 48500,
      },
    ],
    { taxRate: 8.25, retentionRate: 10, commissionRate: 2.5 }
  );

  await prisma.quote.create({
    data: {
      projectId: proj1.id,
      code: "BOQ-101-004",
      title: "Levels 13-15 Structural Steel & Composite Deck Draw",
      type: QuoteType.MILESTONE_DRAW,
      status: QuoteStatus.SENT,
      subtotal: boq1.subtotal,
      discountAmount: boq1.discountAmount,
      taxRate: boq1.taxRate,
      taxAmount: boq1.taxAmount,
      retentionAmount: boq1.retentionAmount,
      commissionAmount: boq1.commissionAmount,
      totalAmount: boq1.totalAmount,
      sandboxState: "NONE",
      notes: "Milestone #4 draw ready for client review. Eligible for CIVIL10 or STEEL15 contract code.",
      createdById: engineerNE.id,
      lineItems: {
        create: boq1.lineItems,
      },
    },
  });

  const boq2 = calculateBoqTotals(
    [
      {
        category: "MEP / Fire Protection",
        description: "Upgrade Lobby Transfer Girder Intumescent Coating to 3-Hr UL Rating",
        unit: "SQFT",
        quantity: 4200,
        unitPrice: 18.5,
      },
      {
        category: "Testing & Inspection",
        description: "Third-Party Ultrasonic Weld & Coating DFT Certification",
        unit: "LS",
        quantity: 1,
        unitPrice: 9500,
      },
    ],
    {
      taxRate: 8.25,
      retentionRate: 10,
      commissionRate: 2.5,
      promo: {
        code: "CIVIL10",
        discountPct: 10,
        maxDiscount: 25000,
        minSubtotal: 10000,
        active: true,
      },
    }
  );

  await prisma.quote.create({
    data: {
      projectId: proj1.id,
      code: "CO-101-007",
      title: "Change Order #07: 3-Hr Intumescent Fireproofing Upgrade",
      type: QuoteType.CHANGE_ORDER,
      status: QuoteStatus.ACCEPTED,
      promoCode: boq2.promoApplied,
      subtotal: boq2.subtotal,
      discountAmount: boq2.discountAmount,
      taxRate: boq2.taxRate,
      taxAmount: boq2.taxAmount,
      retentionAmount: boq2.retentionAmount,
      commissionAmount: boq2.commissionAmount,
      totalAmount: boq2.totalAmount,
      sandboxState: "SUCCEEDED",
      notes: "Approved by Meridian Civic Properties with CIVIL10 partner discount.",
      createdById: managerNE.id,
      approvedById: clientMeridian.id,
      lineItems: {
        create: boq2.lineItems,
      },
    },
  });

  const boq3 = calculateBoqTotals(
    [
      {
        category: "Cleanroom MEP",
        description: "ULPA Fan Filter Units (FFU) & T-Bar Ceiling Grid Package",
        unit: "UNIT",
        quantity: 120,
        unitPrice: 1450,
      },
    ],
    { taxRate: 8.25, retentionRate: 8, commissionRate: 2.5 }
  );

  await prisma.quote.create({
    data: {
      projectId: proj3.id,
      code: "BOQ-201-011",
      title: "Bay 3 ULPA Filtration & Commissioning Draw",
      type: QuoteType.MILESTONE_DRAW,
      status: QuoteStatus.SENT,
      subtotal: boq3.subtotal,
      discountAmount: boq3.discountAmount,
      taxRate: boq3.taxRate,
      taxAmount: boq3.taxAmount,
      retentionAmount: boq3.retentionAmount,
      commissionAmount: boq3.commissionAmount,
      totalAmount: boq3.totalAmount,
      sandboxState: "NONE",
      notes: "Final cleanroom filtration package prior to particle count certification.",
      createdById: engineerSW.id,
      lineItems: {
        create: boq3.lineItems,
      },
    },
  });

  // 12. Punch-List Tasks
  await prisma.punchListTask.createMany({
    data: [
      {
        projectId: proj1.id,
        title: "Torque-check anchor bolts at Grid Line B-6",
        location: "Level 9, Core West",
        trade: "Structural Steel",
        priority: "HIGH",
        status: "OPEN",
        assigneeId: engineerNE.id,
      },
      {
        projectId: proj1.id,
        title: "Seal slab penetration sleeves at Riser Shaft #2",
        location: "Level 6, Mechanical Room",
        trade: "Firestopping",
        priority: "MEDIUM",
        status: "IN_PROGRESS",
        assigneeId: engineerNE.id,
      },
      {
        projectId: proj3.id,
        title: "Calibrate differential pressure sensors in Airlock A",
        location: "Bay 1 Entry",
        trade: "Controls / BMS",
        priority: "HIGH",
        status: "VERIFIED",
        assigneeId: engineerSW.id,
      },
    ],
  });

  // 13. Saved Sites & Handover Milestones
  await prisma.savedSite.createMany({
    data: [
      {
        userId: clientMeridian.id,
        projectId: proj1.id,
        label: "Flagship Manhattan Tower",
      },
      {
        userId: engineerNE.id,
        projectId: proj1.id,
        label: "Primary Active Site",
      },
      {
        userId: ownerUser.id,
        projectId: proj3.id,
        label: "High-Margin Cleanroom",
      },
    ],
  });

  await prisma.handoverMilestone.createMany({
    data: [
      {
        projectId: proj1.id,
        title: "Structural Steel Top-Out Sign-Off",
        category: "Structural",
        dueDate: new Date("2026-12-20"),
        status: "PENDING",
      },
      {
        projectId: proj1.id,
        title: "Mat Foundation Concrete Cure Certificate",
        category: "Geotech / Foundation",
        dueDate: new Date("2026-05-10"),
        status: "COMPLETED",
        signOffBy: "Liam O'Connor, PE",
        completedAt: new Date("2026-05-08"),
      },
      {
        projectId: proj3.id,
        title: "ISO Class-5 Particle Count Certification",
        category: "Commissioning",
        dueDate: new Date("2027-01-15"),
        status: "PENDING",
      },
    ],
  });

  // 14. Notifications & Support Tickets
  await prisma.notification.createMany({
    data: [
      {
        userId: clientMeridian.id,
        title: "New Milestone Draw Ready: BOQ-101-004",
        message: "Levels 13-15 Structural Steel & Composite Deck Draw is awaiting your sandbox review.",
        type: "QUOTE",
        link: `/projects/${proj1.id}`,
      },
      {
        userId: engineerNE.id,
        title: "Critical RFI-101-015 Open",
        message: "Transfer Girder G-8 fireproofing rating requires confirmation before L4 framing.",
        type: "ALERT",
        link: `/projects/${proj1.id}`,
      },
      {
        userId: adminUser.id,
        title: "Subcontractor Compliance Pending",
        message: "SunBelt Concrete & Precast requires insurance & OSHA-30 audit review.",
        type: "COMPLIANCE",
        link: "/dashboard",
      },
    ],
  });

  await prisma.supportTicket.createMany({
    data: [
      {
        ticketNumber: "TKT-2026-041",
        userId: clientMeridian.id,
        projectId: proj1.id,
        subject: "Clarify 10% retention release schedule for Phase 4",
        description:
          "Requesting breakdown of how retention holdback on BOQ-101-004 releases upon Structural Top-Out milestone.",
        category: "BILLING",
        priority: "MEDIUM",
        status: "OPEN",
      },
      {
        ticketNumber: "TKT-2026-042",
        userId: engineerNE.id,
        projectId: proj2.id,
        subject: "Add night-shift crane telemetry access for sub-foreman",
        description: "Need read-only field log visibility for night dewatering crew lead.",
        category: "ACCESS",
        priority: "LOW",
        status: "RESOLVED",
        resolutionNotes: "Provisioned field observer permissions for Zone NE.",
        resolvedById: adminUser.id,
      },
    ],
  });

  // 15. Initial Audit Logs & DEV_OUTBOX
  await prisma.auditLog.createMany({
    data: [
      {
        actorId: ownerUser.id,
        actorEmail: ownerUser.email,
        actorRole: ownerUser.role,
        action: "PLATFORM_CONFIG_INIT",
        resource: "PlatformConfig",
        details: "Initialized tax (8.25%), retention (10%), and commission (2.5%) governance rules.",
      },
      {
        actorId: clientMeridian.id,
        actorEmail: clientMeridian.email,
        actorRole: clientMeridian.role,
        action: "QUOTE_SANDBOX_ACCEPTED",
        resource: "Quote",
        resourceId: "CO-101-007",
        details: "Accepted Change Order #07 with promo CIVIL10.",
      },
    ],
  });

  await prisma.devOutbox.create({
    data: {
      toEmail: "client@apexbuild.io",
      subject: "[ApexBuild CPMS] Milestone Draw BOQ-101-004 Issued",
      body: "A new BOQ Milestone Draw (BOQ-101-004) has been issued for Hudson Yards Commercial Tower Annex.",
      type: "NOTIFICATION",
    },
  });

  console.log("Seeded ApexBuild CPMS database successfully.");
}

if (require.main === module) {
  seedDatabase()
    .catch((e) => {
      console.error(e);
      process.exit(1);
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}
