# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.2.1] - 2026-12-24

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

## [1.2.0] - 2026-12-02

### Added

- "Sensor names language" option (English, French, German, Spanish; French by default): the sensor names of the Apple Santé device are translated. It applies when the device is added.
- The documentation and the configuration screen explain the prerequisites (Gladys Plus, the paid REST API automation of Health Auto Export) and that the device starts empty.

### Changed

- The "Apple Santé" device is no longer offered at install time: it appears in the discovered devices once the webhook has received a first export, or when "Check the webhook" finds one.

## [1.1.0] - 2026-12-01

### Added

- First version of the Apple Santé integration, created from the Gladys JavaScript template.
- Health Auto Export webhook (relayed by Gladys Plus): an "Apple Santé" device with 14 sensors (steps, energy, distance, exercise, flights, sleep, heart rate, resting heart rate, blood oxygen, respiratory rate, weight, body fat, blood pressure).
- Scene triggers "Health metric received" and "Workout received", scene action "Read a health metric", dashboard widget "Health summary", and a "Check the webhook" button.
- Descriptions and texts in English, French, German and Spanish.

### Changed

- The SDK `@gladysassistant/integration-sdk` is at its latest version (0.16.1): no upgrade needed.

### Removed

- The template demo devices, weather provider, demo scene entries and demo widget.

[Unreleased]: https://github.com/gboulvin/gladys-apple-sante-health-auto-export/compare/v1.2.1...HEAD
[1.2.1]: https://github.com/gboulvin/gladys-apple-sante-health-auto-export/compare/v1.2.0...v1.2.1
[1.2.0]: https://github.com/gboulvin/gladys-apple-sante-health-auto-export/compare/v1.1.0...v1.2.0
[1.1.0]: https://github.com/gboulvin/gladys-apple-sante-health-auto-export/releases/tag/v1.1.0
