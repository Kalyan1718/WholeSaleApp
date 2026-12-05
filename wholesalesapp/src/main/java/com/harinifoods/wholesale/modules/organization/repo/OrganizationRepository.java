package com.harinifoods.wholesale.modules.organization.repo;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.harinifoods.wholesale.modules.organization.model.Organization;

@Repository
public interface OrganizationRepository extends JpaRepository<Organization, Long> {
}
