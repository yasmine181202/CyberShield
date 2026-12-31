package com.cybershield.assetservice.repository;

import com.cybershield.assetservice.entity.Asset;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

/**
 * Provides database access and CRUD operations for asset entities through Spring Data JPA.
 */
@Repository
public interface AssetRepository extends JpaRepository<Asset, Long> {
}