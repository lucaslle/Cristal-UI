'use client';

import { Children, cloneElement, createElement, forwardRef, isValidElement, type ReactNode } from 'react';
import * as elements from '@cristal-ui/core/dist/components';
import * as generated from './generated/components.js';

export type * from './generated/components.js';

const dashed = (name: string) => name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
const primitive = (value: unknown) => ['string', 'number', 'boolean'].includes(typeof value);

// @lit/react only sets Stencil props from a client effect, so the server HTML would carry none of them and
// the element would upgrade with its defaults until hydration. On the server, render the tag with its props as attributes.
const withAttributes = <T>(Component: T, element: object): T => {
  if (typeof window !== 'undefined') return Component;
  const { is: tag, observedAttributes } = element as { is: string; observedAttributes: string[] };
  const observed = new Set(observedAttributes);
  return forwardRef<unknown, Record<string, unknown>>(({ className, ...props }, _ref) => {
    const attributes: Record<string, unknown> = { class: className ?? props.class };
    for (const [key, value] of Object.entries(props)) {
      if (!observed.has(dashed(key))) attributes[key] = value;
      else if (primitive(value)) attributes[dashed(key)] = value;
    }
    return createElement(tag, attributes);
  }) as T;
};

export const CrAccordion = withAttributes(generated.CrAccordion, elements.CrAccordion);
export const CrAccordionItem = withAttributes(generated.CrAccordionItem, elements.CrAccordionItem);
export const CrBox = withAttributes(generated.CrBox, elements.CrBox);
export const CrButton = withAttributes(generated.CrButton, elements.CrButton);
export const CrIconButton = withAttributes(generated.CrIconButton, elements.CrIconButton);
export const CrCard = withAttributes(generated.CrCard, elements.CrCard);
export const CrCardInput = withAttributes(generated.CrCardInput, elements.CrCardInput);
export const CrChart = withAttributes(generated.CrChart, elements.CrChart);
export const CrCheckbox = withAttributes(generated.CrCheckbox, elements.CrCheckbox);
export const CrGridLayout = withAttributes(generated.CrGridLayout, elements.CrGridLayout);
export const CrDateRange = withAttributes(generated.CrDateRange, elements.CrDateRange);
export const CrDialog = withAttributes(generated.CrDialog, elements.CrDialog);
export const CrDrawer = withAttributes(generated.CrDrawer, elements.CrDrawer);
export const CrInput = withAttributes(generated.CrInput, elements.CrInput);
export const CrMenu = withAttributes(generated.CrMenu, elements.CrMenu);
export const CrOtp = withAttributes(generated.CrOtp, elements.CrOtp);
export const CrSelect = withAttributes(generated.CrSelect, elements.CrSelect);
export const CrSearch = withAttributes(generated.CrSearch, elements.CrSearch);
export const CrSegmented = withAttributes(generated.CrSegmented, elements.CrSegmented);
export const CrStep = withAttributes(generated.CrStep, elements.CrStep);
export const CrStepper = withAttributes(generated.CrStepper, elements.CrStepper);
export const CrTable = withAttributes(generated.CrTable, elements.CrTable);
export const CrTagInput = withAttributes(generated.CrTagInput, elements.CrTagInput);
export const CrTextarea = withAttributes(generated.CrTextarea, elements.CrTextarea);
export const CrGridItem = withAttributes(generated.CrGridItem, elements.CrGridItem);
export const CrImage = withAttributes(generated.CrImage, elements.CrImage);
export const CrLoader = withAttributes(generated.CrLoader, elements.CrLoader);
export const CrProgress = withAttributes(generated.CrProgress, elements.CrProgress);
export const CrProgressSteps = withAttributes(generated.CrProgressSteps, elements.CrProgressSteps);
export const CrSidebar = withAttributes(generated.CrSidebar, elements.CrSidebar);
export const CrSidebarGroup = withAttributes(generated.CrSidebarGroup, elements.CrSidebarGroup);
export const CrSkeleton = withAttributes(generated.CrSkeleton, elements.CrSkeleton);
export const CrToaster = withAttributes(generated.CrToaster, elements.CrToaster);
export const CrSwitch = withAttributes(generated.CrSwitch, elements.CrSwitch);
export const CrRadioGroup = withAttributes(generated.CrRadioGroup, elements.CrRadioGroup);
export const CrTabPanel = withAttributes(generated.CrTabPanel, elements.CrTabPanel);
export const CrTopbar = withAttributes(generated.CrTopbar, elements.CrTopbar);
export const CrTimePicker = withAttributes(generated.CrTimePicker, elements.CrTimePicker);
export const CrTooltip = withAttributes(generated.CrTooltip, elements.CrTooltip);
export const CrPopover = withAttributes(generated.CrPopover, elements.CrPopover);
export const CrSkipLink = withAttributes(generated.CrSkipLink, elements.CrSkipLink);
export const CrSlider = withAttributes(generated.CrSlider, elements.CrSlider);
export const CrFileUpload = withAttributes(generated.CrFileUpload, elements.CrFileUpload);
export const CrDatePicker = withAttributes(generated.CrDatePicker, elements.CrDatePicker);
export const CrDateTime = withAttributes(generated.CrDateTime, elements.CrDateTime);
export const CrRating = withAttributes(generated.CrRating, elements.CrRating);
export const CrAvatar = withAttributes(generated.CrAvatar, elements.CrAvatar);
export const CrAvatarGroup = withAttributes(generated.CrAvatarGroup, elements.CrAvatarGroup);
export const CrBadge = withAttributes(generated.CrBadge, elements.CrBadge);
export const CrBackground = withAttributes(generated.CrBackground, elements.CrBackground);
export const CrWeather = withAttributes(generated.CrWeather, elements.CrWeather);
export const CrThemeToggle = withAttributes(generated.CrThemeToggle, elements.CrThemeToggle);
export const CrAlert = withAttributes(generated.CrAlert, elements.CrAlert);
export const CrEmptyState = withAttributes(generated.CrEmptyState, elements.CrEmptyState);
export const CrSparkline = withAttributes(generated.CrSparkline, elements.CrSparkline);
export const CrNumber = withAttributes(generated.CrNumber, elements.CrNumber);
export const CrQuantity = withAttributes(generated.CrQuantity, elements.CrQuantity);
export const CrPagination = withAttributes(generated.CrPagination, elements.CrPagination);
export const CrBreadcrumb = withAttributes(generated.CrBreadcrumb, elements.CrBreadcrumb);
export const CrCommandPalette = withAttributes(generated.CrCommandPalette, elements.CrCommandPalette);
export const CrKbd = withAttributes(generated.CrKbd, elements.CrKbd);
export const CrLink = withAttributes(generated.CrLink, elements.CrLink);
export const CrHeading = withAttributes(generated.CrHeading, elements.CrHeading);
export const CrText = withAttributes(generated.CrText, elements.CrText);
export const CrCollapsible = withAttributes(generated.CrCollapsible, elements.CrCollapsible);
export const CrDivider = withAttributes(generated.CrDivider, elements.CrDivider);
export const CrToolbar = withAttributes(generated.CrToolbar, elements.CrToolbar);
export const CrContextMenu = withAttributes(generated.CrContextMenu, elements.CrContextMenu);
export const CrStat = withAttributes(generated.CrStat, elements.CrStat);
export const CrDescriptionList = withAttributes(generated.CrDescriptionList, elements.CrDescriptionList);
export const CrDescriptionItem = withAttributes(generated.CrDescriptionItem, elements.CrDescriptionItem);
export const CrTree = withAttributes(generated.CrTree, elements.CrTree);
export const CrTreeItem = withAttributes(generated.CrTreeItem, elements.CrTreeItem);
export const CrTimeline = withAttributes(generated.CrTimeline, elements.CrTimeline);
export const CrTimelineItem = withAttributes(generated.CrTimelineItem, elements.CrTimelineItem);
export const CrCarousel = withAttributes(generated.CrCarousel, elements.CrCarousel);
export const CrCarouselItem = withAttributes(generated.CrCarouselItem, elements.CrCarouselItem);
export const CrPanelGroup = withAttributes(generated.CrPanelGroup, elements.CrPanelGroup);
export const CrPanel = withAttributes(generated.CrPanel, elements.CrPanel);
export const CrColorPicker = withAttributes(generated.CrColorPicker, elements.CrColorPicker);
export const CrRichText = withAttributes(generated.CrRichText, elements.CrRichText);
export const CrConfirm = withAttributes(generated.CrConfirm, elements.CrConfirm);
export const CrHoverCard = withAttributes(generated.CrHoverCard, elements.CrHoverCard);
export const CrCodeBlock = withAttributes(generated.CrCodeBlock, elements.CrCodeBlock);
const Field = withAttributes(generated.CrField, elements.CrField);

// cr-field relie le contrôle à ses textes dès sa définition, avant l'hydratation : React ne doit pas signaler ces attributs.
const quiet = (children: ReactNode) => {
  let found = false;
  return Children.map(children, (child) => {
    if (found || !isValidElement(child) || typeof child.type !== 'string' || (child.props as { slot?: string }).slot) return child;
    found = true;
    return cloneElement(child, { suppressHydrationWarning: true } as object);
  });
};

export const CrField = forwardRef<unknown, Record<string, unknown>>(({ children, ...props }, ref) =>
  createElement(Field as never, { ...props, ref }, quiet(children as ReactNode)),
) as unknown as typeof Field;
export const CrFieldset = withAttributes(generated.CrFieldset, elements.CrFieldset);
export const CrErrorSummary = withAttributes(generated.CrErrorSummary, elements.CrErrorSummary);
