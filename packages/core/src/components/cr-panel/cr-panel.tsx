import { Component, Prop, h } from '@stencil/core';

/**
 * Un panneau d'un groupe de panneaux redimensionnables (cr-panel-group). Ses tailles sont en pourcentage de la zone ;
 * le groupe les garde dans les limites et pose la barre de séparation entre deux panneaux.
 * @slot - Le contenu du panneau ; il défile dans le panneau s'il est plus grand.
 */
@Component({
  tag: 'cr-panel',
  styleUrl: 'cr-panel.css',
  shadow: true,
})
export class CrPanel {
  /** Nom du panneau, annoncé par la barre qui le contrôle (« Liste »), obligatoire. */
  @Prop({ reflect: true }) label!: string;
  /** Taille de départ, en % de la zone ; sans elle, le reste est partagé entre les panneaux sans taille. Redonnez ici les tailles reçues par crResize. */
  @Prop({ reflect: true }) size?: number;
  /** Taille minimale, en %. */
  @Prop({ reflect: true }) min = 0;
  /** Taille maximale, en %. */
  @Prop({ reflect: true }) max = 100;
  /** Le panneau peut se replier : Entrée sur la barre qui le contrôle le replie ou le déplie. */
  @Prop({ reflect: true }) collapsible = false;
  /** Panneau replié. Le groupe le met à jour, et l'application peut le changer (par exemple depuis son propre bouton). */
  @Prop({ mutable: true, reflect: true }) collapsed = false;

  render() {
    return <slot />;
  }
}
