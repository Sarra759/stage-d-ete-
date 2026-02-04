package com.visteon.visteonapp.entities;


public enum FormationStatus {
    DRAFT,      // brouillon → créé mais pas demandé
    PENDING,    // demande envoyée → attente d’admin
    PUBLISHED,  // validé par admin
    REJECTED    // refusé par admin
}
