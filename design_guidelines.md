# Design Guidelines: AI Video Creation Platform

## Design Approach
**Reference-Based Design** inspired by modern content creation platforms (Canva, CapCut, Kapwing) and social media interfaces (Instagram, TikTok). The design prioritizes visual storytelling, intuitive workflows, and showcasing user-generated content.

## Core Design Principles
1. **Content-First**: Videos and images are the stars
2. **Effortless Creation**: Minimal steps from upload to generation
3. **Visual Feedback**: Clear progress states and previews
4. **Social-Ready**: Interface feels native to social media creators

---

## Layout System

### Spacing Primitives
Use Tailwind units: **2, 4, 6, 8, 12, 16** for consistency
- Tight spacing: `gap-2`, `p-2` (within components)
- Standard spacing: `gap-4`, `p-4`, `m-4` (between related elements)
- Section spacing: `py-12`, `py-16` (vertical rhythm)
- Large gaps: `gap-8`, `gap-12` (grid layouts)

### Grid Structure
- **Upload Area**: Full-width centered container, `max-w-4xl`
- **Gallery View**: Responsive grid `grid-cols-1 md:grid-cols-2 lg:grid-cols-3`
- **Video Player**: Centered with `max-w-3xl`, aspect-ratio-16/9

---

## Typography

### Font Families
- **Primary**: Inter or DM Sans (modern, clean sans-serif)
- **Accent**: Space Grotesk or Outfit (headers, CTAs)

### Hierarchy
- **Hero Heading**: `text-5xl md:text-6xl font-bold` (Space Grotesk)
- **Section Titles**: `text-3xl md:text-4xl font-semibold`
- **Card Titles**: `text-xl font-semibold`
- **Body Text**: `text-base leading-relaxed` (Inter)
- **Captions**: `text-sm text-gray-600`
- **Microcopy**: `text-xs uppercase tracking-wide font-medium`

---

## Component Library

### Navigation
- **Fixed Header**: Sticky navigation with logo, main nav links, and prominent "Create Video" CTA button
- Height: `h-16 md:h-20`
- Logo placement: Left-aligned
- CTA button: Right-aligned, rounded-full with backdrop blur

### Hero Section
- **Height**: `min-h-screen` with centered content
- **Layout**: Split layout on desktop - left side has headline + CTA, right side shows animated video preview showcase
- **CTAs**: Primary "Start Creating" button (large, rounded-full) + secondary "Watch Demo" link
- **Background**: Subtle gradient or animated particles effect (CSS/JS animation)

### Upload Interface
- **Drag-and-Drop Zone**: Large dashed border area (`border-2 border-dashed`), `min-h-96`
- **Visual Cue**: Upload icon (large, 64px), instructional text below
- **Multi-Upload Grid**: After upload, show thumbnail grid with remove buttons (X icon overlay on hover)
- **Thumbnail Cards**: `rounded-2xl` with shadow, aspect-ratio-square

### Generation Controls
- **Prompt Input**: Large textarea (`h-24`), `rounded-xl` with subtle shadow
- **Settings Panel**: Collapsible section with duration selector, aspect ratio toggle, style presets
- **Generate Button**: Full-width on mobile, prominent placement, loading state with spinner

### Progress Indicator
- **Progress Bar**: Full-width, rounded, with percentage label
- **Status Messages**: Below progress bar, showing current generation stage
- **Estimated Time**: Display remaining seconds dynamically

### Video Player
- **Container**: `rounded-3xl` with shadow-2xl
- **Controls**: Custom controls bar with play/pause, timeline scrubber, volume, fullscreen
- **Overlay Actions**: Download button (top-right), share button, regenerate option

### Gallery View
- **Card Design**: Video thumbnail with play button overlay, title beneath, metadata (duration, date)
- **Hover State**: Scale up slightly (`hover:scale-105 transition-transform`), show actions (edit, delete, share)
- **Empty State**: Illustration + "Create your first video" message

### Footer
- Social links, quick navigation, newsletter signup form (`rounded-full` input + button combo)

---

## Images

### Hero Section
**Large Hero Visual**: Right side of hero split - animated carousel or video montage showing example AI-generated videos. Use high-quality sample videos/screenshots with motion blur effects or floating device mockups displaying generated content.

### Feature Sections
- **How It Works**: Step-by-step illustrations (upload → AI generation → download) with custom iconography
- **Example Gallery**: Grid of sample generated videos with thumbnail previews
- **Testimonials**: User avatars alongside video samples they created

### Upload Zone
- Placeholder illustration when empty (artistic representation of image-to-video concept)
- After upload: User's actual uploaded images in grid format

---

## Animations
- **Upload Zone**: Subtle pulse animation on empty state
- **Progress Bar**: Smooth fill animation with easing
- **Card Hovers**: Transform scale + shadow increase
- **Button States**: Gentle background shift, no complex transitions

---

## Key Screens

1. **Landing/Hero**: Full-screen hero with CTA + animated showcase
2. **Creation Studio**: Upload interface + prompt input + generate controls (single focused view)
3. **Generation Progress**: Large progress bar + preview placeholder + status updates
4. **Video Preview**: Centered player + action buttons + metadata
5. **Gallery**: Grid of all user-generated videos with search/filter

---

## Accessibility
- High contrast ratios for all text
- Focus states on all interactive elements (`ring-2 ring-offset-2`)
- ARIA labels for icon-only buttons
- Keyboard navigation for video controls
- Alt text for all decorative images