-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('admin', 'voluntario');

-- CreateEnum
CREATE TYPE "AnimalSpecies" AS ENUM ('dog', 'cat');

-- CreateEnum
CREATE TYPE "AnimalSex" AS ENUM ('male', 'female');

-- CreateEnum
CREATE TYPE "AnimalSize" AS ENUM ('P', 'M', 'G');

-- CreateEnum
CREATE TYPE "AnimalStatus" AS ENUM ('available', 'adopted', 'treatment');

-- CreateEnum
CREATE TYPE "HousingType" AS ENUM ('house', 'apartment');

-- CreateEnum
CREATE TYPE "AdoptionRequestStatus" AS ENUM ('pending', 'approved', 'rejected');

-- CreateTable
CREATE TABLE "users" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "role" "UserRole" NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "animals" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "species" "AnimalSpecies" NOT NULL,
    "sex" "AnimalSex" NOT NULL,
    "size" "AnimalSize" NOT NULL,
    "age_description" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "photo_url" TEXT,
    "photo_public_id" TEXT,
    "status" "AnimalStatus" NOT NULL DEFAULT 'available',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "animals_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "adoption_requests" (
    "id" UUID NOT NULL,
    "animal_id" UUID NOT NULL,
    "applicant_name" TEXT NOT NULL,
    "applicant_whatsapp" TEXT NOT NULL,
    "applicant_email" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "neighborhood" TEXT NOT NULL,
    "housing_type" "HousingType" NOT NULL,
    "has_other_pets" BOOLEAN NOT NULL,
    "agreed_to_terms" BOOLEAN NOT NULL,
    "status" "AdoptionRequestStatus" NOT NULL DEFAULT 'pending',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "adoption_requests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "adoptions" (
    "id" UUID NOT NULL,
    "animal_id" UUID NOT NULL,
    "adoption_request_id" UUID,
    "adoption_date" TIMESTAMP(3) NOT NULL,
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "adoptions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ngo_settings" (
    "id" UUID NOT NULL,
    "ngo_whatsapp" TEXT,
    "pix_key" TEXT,
    "pix_beneficiary" TEXT,
    "pix_qr_code_url" TEXT,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ngo_settings_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE INDEX "animals_status_idx" ON "animals"("status");

-- CreateIndex
CREATE INDEX "animals_species_idx" ON "animals"("species");

-- CreateIndex
CREATE INDEX "animals_sex_idx" ON "animals"("sex");

-- CreateIndex
CREATE INDEX "animals_size_idx" ON "animals"("size");

-- CreateIndex
CREATE INDEX "animals_created_at_idx" ON "animals"("created_at");

-- CreateIndex
CREATE INDEX "animals_deleted_at_idx" ON "animals"("deleted_at");

-- CreateIndex
CREATE INDEX "adoption_requests_status_idx" ON "adoption_requests"("status");

-- CreateIndex
CREATE INDEX "adoption_requests_animal_id_idx" ON "adoption_requests"("animal_id");

-- CreateIndex
CREATE INDEX "adoption_requests_created_at_idx" ON "adoption_requests"("created_at");

-- CreateIndex
CREATE UNIQUE INDEX "adoptions_animal_id_key" ON "adoptions"("animal_id");

-- CreateIndex
CREATE UNIQUE INDEX "adoptions_adoption_request_id_key" ON "adoptions"("adoption_request_id");

-- CreateIndex
CREATE INDEX "adoptions_adoption_date_idx" ON "adoptions"("adoption_date");

-- AddForeignKey
ALTER TABLE "adoption_requests" ADD CONSTRAINT "adoption_requests_animal_id_fkey" FOREIGN KEY ("animal_id") REFERENCES "animals"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "adoptions" ADD CONSTRAINT "adoptions_animal_id_fkey" FOREIGN KEY ("animal_id") REFERENCES "animals"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "adoptions" ADD CONSTRAINT "adoptions_adoption_request_id_fkey" FOREIGN KEY ("adoption_request_id") REFERENCES "adoption_requests"("id") ON DELETE SET NULL ON UPDATE CASCADE;
