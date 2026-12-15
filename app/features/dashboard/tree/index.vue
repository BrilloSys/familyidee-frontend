<template>
  <div class="explorer-frame">
  <div class="family-explorer" :data-theme="theme" :data-view="view" :data-mode="mode">
    <button type="button" class="skip" @click="content?.focus()">Skip to the explorer</button>
    <header class="mast">
      <div class="mast-inner">
        <NuxtLink v-if="officeTreeId" :to="{ path: '/office-admin', query: { section: 'trees' } }"
          class="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-2 py-1.5 text-xs font-semibold text-[var(--brand)] hover:bg-[var(--hover)]">
          <ArrowLeft :size="16" aria-hidden="true" /> Family trees
        </NuxtLink>
        <NuxtLink v-else-if="!embeddedInPortal" class="brand" to="/dashboard" aria-label="Family iDee dashboard">
          <AppLogo decorative />
        </NuxtLink>
        <nav class="main-nav" aria-label="Explorer views">
          <button v-for="tab in explorerViews" :key="tab.id" type="button"
            :aria-current="view === tab.id ? 'page' : undefined" @click="view = tab.id">
            <Icon :name="tab.icon" />{{ tab.label }}
          </button>
        </nav>
        <label class="theme-choice">
          <span class="theme-swatch" aria-hidden="true"></span>
          <select v-model="theme" aria-label="Design theme">
            <option v-for="option in themeOptions" :key="option.value" :value="option.value">{{ option.label }}</option>
          </select>
          <Icon name="down" :size="12" />
        </label>
      </div>
    </header>

    <main ref="content" class="explorer-content" tabindex="-1">
      <section v-if="isPending" class="empty" role="status">
        <h1>Family explorer</h1>
        <p>Loading family records…</p>
      </section>
      <section v-else-if="isError" class="empty" role="alert">
        <h1>Family explorer</h1>
        <p>{{ loadError }}</p>
        <NuxtLink v-if="errorStatus === 401" class="solid" to="/auth/login">Sign in</NuxtLink>
        <button v-else type="button" class="solid" @click="refetch()">Try again</button>
      </section>
      <section v-else-if="!people.length" class="empty">
        <h1>{{ archive?.name || 'Family explorer' }}</h1>
        <p>Add a person to start exploring this tree.</p>
        <button v-if="officeTreeId && canEditRecords" type="button" class="solid" aria-haspopup="dialog" @click="openStandalonePerson">
          <Icon name="plus" :size="15" /> Add person
        </button>
        <NuxtLink v-else-if="!officeTreeId" class="solid" to="/people">Open People</NuxtLink>
      </section>

      <template v-else>
        <section class="hero">
          <div>
            <div class="eyebrow lead">Family archive</div>
            <h1>{{ heading }}</h1>
            <p v-if="view === 'linked'">{{ archiveSummary }}</p>
            <p v-else-if="view === 'atlas'">Explore the places in your family records.</p>
            <p v-else>Browse family members by generation, birth year and branch.</p>
          </div>
          <div v-if="view === 'linked'" class="stats" aria-label="Family archive summary">
            <div v-for="metric in metrics" :key="metric.label" class="stat">
              <div><Icon :name="metric.icon" :size="17" /><strong>{{ metric.value }}</strong></div>
              <span>{{ metric.label }}</span>
            </div>
          </div>
        </section>

        <div v-if="canSwitchEditMode && (showTree || view === 'register')" class="tree-edit-bar">
          <div class="segmented" role="group" aria-label="Tree interaction mode">
            <button type="button" :aria-pressed="!editingRecords" @click="interactionMode = 'view'">
              <Icon name="eye" :size="14" /> View mode
            </button>
            <button type="button" :aria-pressed="editingRecords" @click="interactionMode = 'edit'">
              <Icon name="edit" :size="14" /> Edit mode
            </button>
          </div>
          <button v-if="officeTreeId && editingRecords && canEditRecords" type="button" class="tree-add-button" aria-haspopup="dialog"
            @click="openStandalonePerson">
            <Icon name="plus" :size="13" /> Add person
          </button>
        </div>

        <template v-if="view === 'linked'">
          <div class="toolbar">
            <div class="segmented" role="group" aria-label="Tree display mode">
              <button v-for="item in treeModes" :key="item.id" type="button"
                :aria-pressed="mode === item.id" @click="mode = item.id">
                <Icon :name="item.icon" />{{ item.label }}
              </button>
            </div>
            <div class="filter-row">
              <label class="searchbox"><Icon name="search" />
                <input v-model="query" type="search" aria-label="Find a family member" placeholder="Find someone…"
                  @keydown.enter.prevent="selectFirstMatch" />
              </label>
              <label class="select-wrap">
                <select v-model="generation" aria-label="Filter by generation">
                  <option value="all">All generations</option>
                  <option v-for="level in generations" :key="level" :value="level">Generation {{ roman(level) }}</option>
                </select><Icon name="down" :size="14" />
              </label>
              <label class="select-wrap">
                <select v-model="branch" aria-label="Filter by branch">
                  <option value="all">All branches</option>
                  <option v-for="item in branches" :key="item" :value="item">{{ item }}</option>
                </select><Icon name="down" :size="14" />
              </label>
              <button type="button" class="icon-btn" aria-label="Reset all filters" title="Reset all filters" @click="clearFilters">
                <Icon name="reset" />
              </button>
            </div>
          </div>
          <div v-if="hasConnectionData" class="connection-tools" aria-label="Relationship display">
            <label class="select-wrap">
              <select v-model="connectionLayer" aria-label="Relationship layer">
                <option v-for="item in layerOptions" :key="item.value" :value="item.value">{{ item.label }}</option>
              </select><Icon name="down" :size="14" />
            </label>
            <label class="select-wrap">
              <select v-model="ancestryFocus" aria-label="Ancestry focus">
                <option value="all">All parental branches</option>
                <option value="maternal">Maternal focus</option>
                <option value="paternal">Paternal focus</option>
              </select><Icon name="down" :size="14" />
            </label>
            <label class="connection-date">As of <input v-model="connectionDate" type="date" aria-label="Relationship date" /></label>
            <label class="connection-check"><input v-model="showHistory" type="checkbox" /> Show history</label>
            <label class="connection-check"><input v-model="preferFamilyTerms" type="checkbox" /> Family terms</label>
            <button v-if="selected" type="button" class="text-button" aria-haspopup="dialog" @click="connectionListOpen = true">
              <Icon name="link" :size="15" /> Connections
            </button>
          </div>
          <div class="context-line">
            <span role="status">Showing <b>{{ matchingPeople.length }} of {{ people.length }}</b> members
              <template v-if="birthRange"><i>·</i> {{ birthRange }} birth years</template>
            </span>
            <span v-if="mode === 'linked'" class="sync"><Icon name="link" :size="14" /> Tree and Earth are linked</span>
          </div>
        </template>

        <section v-if="view === 'linked' && !matchingPeople.length" class="empty">
          <h2>No matching family members</h2>
          <p>Try another name, generation or branch.</p>
          <button type="button" class="solid" @click="clearFilters">Clear filters</button>
        </section>

        <div v-else-if="view !== 'register'" :class="view === 'atlas' ? 'atlas-grid' : ['linked-grid', { solo: mode !== 'linked', 'earth-layout': mode === 'earth' }]">
          <section v-if="showTree" class="panel structure" aria-label="Family tree">
            <div class="tree-head">
              <div class="tree-title"><span class="tree-symbol"><Icon name="tree" :size="20" /></span><h2>Family tree</h2></div>
              <div class="canvas-actions">
                <button type="button" class="legend-switch" :aria-expanded="legendOpen" @click="legendOpen = !legendOpen">
                  <Icon name="layers" :size="15" /> Legend <Icon name="down" :size="12" />
                </button>
                <div class="zoom-tools" role="group" aria-label="Tree zoom">
                  <button type="button" aria-label="Zoom out of family tree" @click="zoomTree(1 / 1.25)"><Icon name="minus" :size="15" /></button>
                  <button type="button" aria-label="Fit family tree to view" @click="fitTree"><Icon name="focus" :size="14" /> Fit</button>
                  <button type="button" aria-label="Zoom in to family tree" @click="zoomTree(1.25)"><Icon name="plus" :size="15" /></button>
                </div>
              </div>
            </div>
            <div v-show="legendOpen" class="bond-legend">
              <span><i class="key-parent"></i>Parent and child</span>
              <span><i class="key-partner"></i>Partners</span>
              <span><i class="key-lineage"></i>{{ inspectedConnection ? 'Selected relationship' : 'Selected ancestry' }}</span>
              <span v-if="connectionKinds.has('adopted')"><i class="key-adopted"></i>Adopted</span>
              <span v-if="connectionKinds.has('maternal-name')"><i class="key-maternal"></i>Maternal surname</span>
              <template v-if="hasConnectionData">
                <span><i class="key-legal"></i>Adoptive or legal</span>
                <span><i class="key-care"></i>Step or care</span>
                <span><i class="key-cultural"></i>Cultural or social</span>
                <span v-if="connectionLayer === 'origins'"><i class="key-gestational"></i>Gestational</span>
                <span v-if="connectionLayer === 'research'"><i class="key-research"></i>Research claim</span>
              </template>
              <span v-if="viewer"><i class="key-self"></i>You</span>
            </div>
            <div class="tree-workspace" :class="{ expanded: mode === 'tree' }">
              <div class="tree-body">
                <div class="track-rail" :class="{ 'compact-labels': compactTrackLabels }" aria-hidden="true">
                  <div v-for="{ level, y } in visibleTrackLabels" :key="level" class="track-label"
                    :class="{ 'viewer-track': level === viewer?.generation }"
                    :style="{ top: (treeOffset.y + y * treeZoom) + 'px' }">
                    <small>GEN {{ String(level).padStart(2, '0') }}</small>
                    <strong>{{ trackLabel(level) }}</strong>
                  </div>
                </div>
                <div ref="treeViewport" class="tree-viewport" :tabindex="focusablePersonId ? -1 : 0" role="group" aria-label="Family tree canvas"
                  aria-keyshortcuts="ArrowUp ArrowDown ArrowLeft ArrowRight Enter Escape + - Home"
                  aria-description="Use the arrow keys to move between relatives, Enter to open a record, plus and minus to zoom, and Home to fit. Hold Shift and use the arrow keys to pan."
                  @keydown="treeKeys" @wheel.prevent="wheelTree" @pointerdown="startTreeGesture" @pointermove="moveTreeGesture"
                  @pointerup="endTreeGesture" @pointercancel="endTreeGesture" @lostpointercapture="endTreeGesture">
                  <p v-if="selectedSibling" class="sibling-selection" role="status">
                    <i aria-hidden="true"></i>
                    Sibling selection · {{ shortPersonName(selectedSibling.fromPersonId) }} and {{ shortPersonName(selectedSibling.toPersonId) }}
                  </p>
                  <div class="tree-world" :class="{ 'hide-captions': compactTrackLabels }" :style="{
                    width: layout.width + 'px',
                    height: layout.height + 'px',
                    transform: 'translate(' + treeOffset.x + 'px,' + treeOffset.y + 'px) scale(' + treeZoom + ')',
                    '--avatar-size': treeMetrics.avatarRadius * 2 + 'px',
                    '--label-size': treeLabelSize + 'px',
                    '--date-size': treeDateSize + 'px',
                  }">
                    <div v-for="(level, index) in generations.slice(1)" :key="level" class="track-guide"
                      :style="{ top: (rowY(index + 1) - treeMetrics.rowHeight / 2) + 'px' }"></div>
                    <svg class="bond-layer" :viewBox="'0 0 ' + layout.width + ' ' + layout.height" aria-hidden="true">
                      <g v-for="edge in treeEdges" :key="edge.id">
                        <path :d="edge.path" :class="[edge.kind, edge.bond, { traced: edge.active }]"
                          :data-child="edge.childId" :data-parents="edge.parentIds?.join(' ')" :data-relationship="edge.relationshipId"
                          :data-connections="edge.connectionIds?.join(' ')" :data-segment="edge.segment" />
                        <path v-if="hasConnectionData && edge.connectionIds?.length" :d="edge.path" class="connection-hit"
                          @pointerdown.stop @click.stop="inspectConnections(edge.connectionIds)" />
                      </g>
                    </svg>
                    <button v-for="node in treeNodes" :key="node.person.id" type="button" class="person-node"
                      :tabindex="node.person.id === focusablePersonId ? 0 : -1" :data-person="node.person.id"
                      :class="{ selected: !selectedSibling && selectedId === node.person.id,
                        'sibling-selected': siblingParticipantIds.has(node.person.id), self: viewer?.id === node.person.id }"
                      :style="{ left: node.x + 'px', top: node.y + 'px' }" :disabled="!matchingIds.has(node.person.id)"
                      :aria-label="fullName(node.person) + ', ' + lifeDates(node.person) + (node.person.id === viewer?.id ? ', you' : '')"
                      :aria-pressed="selectedSibling ? siblingParticipantIds.has(node.person.id) : selectedId === node.person.id" :aria-haspopup="editingTree ? 'dialog' : undefined"
                      :title="fullName(node.person) + ' · ' + lifeDates(node.person)"
                      @click="chooseNode($event, node.person)">
                      <span class="avatar-disc" :class="tone(node.person)">
                        <AvatarFace :person="node.person" :show-totem="false" />
                        <span v-if="node.person.id === viewer?.id" class="self-mark" aria-hidden="true"><Icon name="user" :size="17" /></span>
                      </span>
                      <span class="person-label">{{ node.person.firstName || node.person.lastName }}</span>
                      <span v-if="node.person.birthYear || node.person.deathYear" class="person-years">{{ lifeDates(node.person) }}</span>
                    </button>
                  </div>
                </div>
              </div>

              <aside v-if="mode === 'tree'" class="tree-inspector" :class="{ 'inspects-connection': inspectedConnection }" :aria-label="inspectedConnection ? 'Relationship inspector' : 'Selected person details'">
                <template v-if="inspectedConnection">
                  <button ref="connectionBack" type="button" class="connection-back" @click="returnToSelectedPerson">Back to person</button>
                  <div class="eyebrow">Relationship inspector</div>
                  <label v-if="inspectedOptions.length > 1" class="connection-choice">
                    Connection
                    <select v-model="inspectedId">
                      <option v-for="item in inspectedOptions" :key="item.id" :value="item.id">{{ connectionOptionLabel(item) }}</option>
                    </select>
                  </label>
                  <ConnectionDetails :connection="inspectedConnection" :from-name="personName(inspectedConnection.fromPersonId)"
                    :to-name="personName(inspectedConnection.toPersonId)" :editable="editingRecords && inspectedConnection.canEdit"
                    :sibling-label="selectedSiblingBasis" :shared-parents="selectedSharedParents" @edit="editConnection(inspectedConnection)" @person="selectConnectionPerson" />
                </template>
                <template v-else-if="selected">
                  <div class="eyebrow">Selected person</div>
                  <div class="inspector-avatar" :class="tone(selected)"><AvatarFace :person="selected" :show-totem="false" /></div>
                  <h3>{{ fullName(selected) }}</h3>
                  <span class="inspector-gen">Generation {{ roman(selected.generation) }}<template v-if="selected.id === viewer?.id"> · You</template></span>
                  <dl class="record-facts">
                    <div><dt><Icon name="clock" :size="15" />Life dates</dt><dd>{{ lifeDates(selected) }}</dd></div>
                    <div>
                      <dt><Icon name="pin" :size="15" />{{ selectedResidenceKind === 'historical' ? 'Historical residence' : 'Residence' }}</dt>
                      <dd>{{ placeLabel(selectedPlace) }}</dd>
                    </div>
                  </dl>
                  <div v-if="hasConnectionData" class="record-family">
                    <span class="eyebrow">Connections</span>
                    <button v-for="item in personConnections.slice(0, 6)" :key="item.id" type="button" @click="inspectConnections([item.id])">
                      {{ connectionTitle(item, preferFamilyTerms) }} · {{ connectedName(item) }}
                    </button>
                    <span v-if="!personConnections.length" class="unrecorded">None recorded in this layer</span>
                    <button v-if="personConnections.length > 6" type="button" @click="connectionListOpen = true">View all connections</button>
                    <button v-if="editingTree && canEditRecords" type="button" @click="openConnectionEditor(selected)">
                      <Icon name="plus" :size="14" /> Add connection
                    </button>
                  </div>
                  <div v-for="group in hasConnectionData ? [] : immediateFamily" :key="group.label" class="record-family">
                    <span class="eyebrow">{{ group.label }}</span>
                    <button v-for="relative in group.members" :key="relative.id" type="button" @click="chooseRelative(relative)">
                      {{ fullName(relative) }} <Icon name="next" :size="12" />
                    </button>
                    <span v-if="!group.members.length" class="unrecorded">None recorded</span>
                  </div>
                  <button type="button" class="record-primary" aria-haspopup="dialog" @click="openTreeRecord(selected)">
                    <Icon name="user" :size="15" />View full record
                  </button>
                  <button v-if="personConnections.length" type="button" class="mobile-connections" aria-haspopup="dialog"
                    @click="connectionListOpen = true">View connections</button>
                </template>
                <p v-else class="inspector-empty">Select a person to see their family record.</p>
              </aside>
            </div>
            <div class="sr" role="group" aria-label="Family tree by generation">
              <ul>
                <li v-for="row in matchingGenerationRows" :key="row.generation">
                  {{ trackLabel(row.generation) }}
                  <ul>
                    <li v-for="person in row.members" :key="person.id">
                      {{ fullName(person) }}, {{ lifeDates(person) }}.
                      <template v-if="person.parentIds.length"> Parents {{ relatives(person.parentIds).map(fullName).join(', ') }}.</template>
                      <template v-if="person.partnerIds.length"> Partners {{ relatives(person.partnerIds).map(fullName).join(', ') }}.</template>
                    </li>
                  </ul>
                </li>
              </ul>
            </div>

            <div v-if="quickRelationships.length && selected" class="relative-actions" role="group"
              :aria-label="'Add a relative of ' + fullName(selected)">
              <button v-for="relationship in quickRelationships" :key="relationship" type="button" class="tree-add-button"
                :aria-label="'Add ' + relationship.toLowerCase()" @click="openRelativeFor(selected, relationship)">
                <Icon name="plus" :size="13" />{{ relationship }}
              </button>
            </div>
            <div class="canvas-foot">
              <span><Icon name="hand" :size="14" />Drag to pan <i>·</i> Scroll to zoom</span>
              <div><output aria-label="Tree zoom percentage">{{ Math.round(treeZoom * 100) }}%</output>
                <button v-if="viewer" type="button" aria-label="Centre tree on your node" @click="centrePerson(viewer)">
                  <Icon name="target" :size="15" />Find me
                </button>
              </div>
            </div>
            <div v-if="selected" class="lineage">
              <div class="eyebrow"><Icon name="route" :size="15" /> Selected lineage</div>
              <div class="crumbs">
                <template v-for="(person, index) in selectedLineage" :key="person.id">
                  <Icon v-if="index" name="next" :size="12" />
                  <button type="button" :class="{ last: person.id === selectedId }" @click="chooseRelative(person)">{{ person.firstName }}</button>
                </template>
              </div>
            </div>
          </section>

          <aside v-if="view === 'atlas'" class="atlas-index" aria-label="Location index">
            <div class="eyebrow">Places</div><h2>Location index</h2>
            <label class="searchbox"><Icon name="search" />
              <input v-model="placeQuery" type="search" aria-label="Find a place" placeholder="Find a place…" />
            </label>
            <label class="select-wrap">
              <select v-model="country" aria-label="Filter by country">
                <option value="all">All countries</option>
                <option v-for="item in countries" :key="item" :value="item">{{ item }}</option>
              </select><Icon name="down" :size="14" />
            </label>
            <div class="loc-rows">
              <button v-for="group in mapPlaces" :key="group.place.id" type="button" class="loc-row"
                :aria-pressed="group.place.id === selectedPlaceId" @click="selectPlace(group.place)">
                <span class="loc-code">{{ group.place.countryCode }}</span>
                <span><strong>{{ group.place.name }}</strong><small>{{ group.place.country }}</small></span>
                <b>{{ group.members.length }}</b>
              </button>
              <p v-if="!mapPlaces.length" class="muted-text">No matching places.</p>
            </div>
          </aside>

          <section v-if="showGlobe" :class="view === 'atlas' ? 'atlas-map' : 'panel map-panel'" aria-label="Earth view">
            <div v-if="view === 'linked'" class="panel-top">
              <div class="earth-title"><span class="tree-symbol"><Icon name="globe" :size="20" /></span><h2>Earth view</h2></div>
              <label v-if="mapPlaces.length" class="select-wrap">
                <select :value="mapPlaces.some(group => group.place.id === selectedPlaceId) ? selectedPlaceId : ''"
                  aria-label="Display a location" @change="changeLocation">
                  <option value="" disabled>Choose a location</option>
                  <option v-for="group in mapPlaces" :key="group.place.id" :value="group.place.id">{{ placeLabel(group.place) }}</option>
                </select><Icon name="down" :size="14" />
              </label>
            </div>

            <div class="globe-stage">
              <canvas ref="canvas" class="earth-canvas" :class="{ dragging }" tabindex="0"
                aria-label="Interactive globe"
                aria-description="Drag or use the arrow keys to rotate. Use plus and minus to zoom and Home to reset."
                @keydown="globeKeys" @wheel.prevent="zoomGlobe($event.deltaY < 0 ? 0.12 : -0.12)"
                @pointerdown="beginGlobeDrag" @pointermove="moveGlobeDrag"
                @pointerup="endGlobeDrag" @pointercancel="endGlobeDrag" @lostpointercapture="endGlobeDrag"></canvas>
              <div class="markers">
                <svg class="leaders" aria-hidden="true">
                  <line v-for="pin in pins.filter(item => item.displaced)" :key="pin.id"
                    :x1="pin.originX + '%'" :y1="pin.originY + '%'" :x2="pin.x + '%'" :y2="pin.y + '%'" />
                </svg>
                <button v-for="pin in pins" :key="pin.id" type="button" class="map-pin"
                  :class="{ chosen: pin.id === selectedPlaceId, historical: pin.historical }"
                  :style="{ left: pin.x + '%', top: pin.y + '%' }" :title="pin.label"
                  :aria-label="pin.label" :aria-pressed="pin.id === selectedPlaceId" @click="pickMarker(pin.id)">
                  {{ pin.count }}<span v-if="pin.id === selectedPlaceId" class="pin-label" :class="{ below: pin.labelBelow }">{{ pin.name }}</span>
                </button>
              </div>
              <span class="map-corner"><Icon name="globe" :size="14" /> Interactive Earth</span>
              <span class="north" aria-label="North">N<svg viewBox="0 0 16 22" aria-hidden="true"><path fill="currentColor" d="M8 1 14 19 8 15Z" /><path fill="currentColor" opacity=".55" d="M8 1 2 19 8 15Z" /></svg></span>
              <div class="globe-tools" role="group" aria-label="Globe zoom">
                <button type="button" class="icon-btn" aria-label="Zoom in to globe" :disabled="camera.zoom >= 1.55" @click="zoomGlobe(0.15)"><Icon name="plus" /></button>
                <button type="button" class="icon-btn" aria-label="Zoom out of globe" :disabled="camera.zoom <= 0.7" @click="zoomGlobe(-0.15)"><Icon name="minus" /></button>
                <button type="button" class="icon-btn" aria-label="Reset globe orientation" @click="resetCamera"><Icon name="focus" /></button>
              </div>
              <span class="rotate-hint"><Icon name="hand" :size="13" />Drag to rotate</span>
              <span class="in-view">{{ pins.length }} / {{ mappedPlaces.length }} locations in view</span>
            </div>
            <div v-if="view === 'atlas' && origin?.coordinates" class="atlas-map-foot">
              <span><Icon name="route" />Connections to {{ origin.name }}</span>
              <button type="button" class="toggle" :aria-pressed="connections" :aria-label="'Show connections to ' + origin.name" @click="connections = !connections"><i></i></button>
            </div>
            <div v-if="view === 'linked'" class="earth-key" aria-label="Map marker legend">
              <span><i></i>Current residence</span>
              <span><i class="past"></i>Historical residence</span>
              <small>Numbers show people per place</small>
            </div>
            <div v-if="unmappedPlaceCount || hasApproximatePlaces" class="map-notes">
              <span v-if="unmappedPlaceCount">{{ plural(unmappedPlaceCount, 'saved location') }} with unrecorded coordinates</span>
              <a v-if="hasApproximatePlaces" href="https://www.geonames.org/" target="_blank" rel="noopener noreferrer">Place data by GeoNames</a>
            </div>
            <section v-if="googlePlaces.length" class="google-earth-places" aria-label="Google Maps locations">
              <h3>Google Maps locations</h3>
              <ul>
                <li v-for="place in googlePlaces" :key="place.id">
                  <GooglePlaceDetails :place-id="place.googlePlaceId" @coordinates="plotGooglePlace" />
                  <button v-if="place.coordinates && matchingGooglePlaceIds.has(place.id)" type="button" class="google-place-action"
                    :aria-pressed="selectedPlaceId === place.id" @click="selectPlace(place)">Show on globe</button>
                </li>
              </ul>
            </section>
            <div v-if="view === 'linked' && mode === 'linked'" class="place-card">
              <div class="place-icon"><Icon name="pin" :size="20" /></div>
              <template v-if="selectedPlace">
                <div>
                  <strong>{{ selectedPlace.name }}<small v-if="selectedPlace.country"> · {{ [selectedPlace.region, selectedPlace.country].filter(Boolean).join(', ') }}</small></strong>
                  <span>{{ formatCoordinates(selectedPlace) }}</span>
                </div>
                <button v-if="visibleResidents.length" type="button" class="place-count"
                  :aria-label="'Choose a family member in ' + selectedPlace.name" @click="openPlaceRecords">
                  {{ plural(visibleResidents.length, 'member') }}<Icon name="next" :size="13" />
                </button>
              </template>
              <span v-else>{{ mapPlaces.length ? 'Choose a location' : 'No recorded residences for these members.' }}</span>
            </div>
          </section>

          <aside v-if="showLocationDetails" :class="view === 'atlas' ? 'atlas-detail' : 'earth-detail panel'" aria-label="Selected location details">
            <div class="eyebrow"><Icon name="pin" :size="14" /> Selected location</div>
            <template v-if="selectedPlace">
              <h2>{{ selectedPlace.name }}</h2>
              <p>{{ [selectedPlace.region, selectedPlace.country].filter(Boolean).join(', ') }}</p>
              <div class="coord">{{ formatCoordinates(selectedPlace) }}</div>
              <div class="record-summary"><strong>{{ visibleResidents.length }}</strong><span>family {{ visibleResidents.length === 1 ? 'member' : 'members' }}</span></div>
              <div class="eyebrow list-title">People at this location</div>
              <div class="place-people">
                <button v-for="resident in pagedResidents" :key="resident.person.id" type="button" class="person-row"
                  @click="openRecord(resident.person, selectedPlaceId)">
                  <span class="mini-avatar" :class="tone(resident.person)"><AvatarFace :person="resident.person" /></span>
                  <span><strong>{{ fullName(resident.person) }}</strong>
                    <small>Gen {{ roman(resident.person.generation) }} · {{ lifeDates(resident.person) }} · {{ residenceLabel(resident.kinds) }}</small>
                  </span><Icon name="next" :size="14" />
                </button>
                <p v-if="!visibleResidents.length" class="muted-text">No members here match the active filters.</p>
              </div>
              <UPagination v-if="visibleResidents.length > residentsPerPage" v-model:page="residentsPage"
                :total="visibleResidents.length" :items-per-page="residentsPerPage" size="sm" aria-label="Location member pages" />
              <button v-if="selected" type="button" class="atlas-detail-btn" @click="openInLinked(selected)">
                <Icon name="split" :size="15" />Open linked explorer
              </button>
            </template>
            <p v-else class="muted-text">{{ mapPlaces.length ? 'Choose a location to see its records.' : 'No recorded residences match the active filters.' }}</p>
          </aside>
        </div>

        <div v-if="view === 'linked' && mode !== 'tree' && selected" class="profile-ribbon">
          <span class="round-avatar" :class="tone(selected)"><AvatarFace :person="selected" :show-totem="false" /></span>
          <div class="selected-name"><span class="eyebrow">Selected person</span><strong>{{ fullName(selected) }}</strong></div>
          <span class="ribbon-fact"><Icon name="layers" :size="15" />Generation {{ roman(selected.generation) }}</span>
          <span v-if="selectedPlace" class="ribbon-fact"><Icon name="pin" :size="15" />{{ selectedPlace.name }}</span>
          <button v-if="inspectedConnection" type="button" class="text-button" aria-haspopup="dialog" @click="connectionInspectorOpen = true">
            <Icon name="link" :size="15" />{{ inspectedConnection.label }}
          </button>
          <button type="button" class="text-button" aria-haspopup="dialog" @click="openTreeRecord(selected)">
            <Icon name="user" :size="15" />View record
          </button>
        </div>

        <div v-if="view === 'register'" class="register-grid">
          <aside class="register-index" aria-label="Choose a generation">
            <div class="eyebrow">Family lines</div><h2>Generations</h2>
            <button v-for="level in generations" :key="level" type="button" class="gen-select"
              :aria-pressed="registerGeneration === level" @click="selectRegisterGeneration(level)">
              <span class="gen-roman">{{ roman(level) }}</span>
              <span><strong>{{ trackLabel(level) }}</strong><small>{{ plural(peopleByGeneration.get(level)?.length ?? 0, 'member') }}</small></span>
            </button>
          </aside>
          <section class="register-list">
            <div class="register-list-head">
              <div><div class="eyebrow">Family records</div><h2>Generation {{ roman(registerGeneration) }}</h2></div>
              <label class="searchbox"><Icon name="search" />
                <input v-model="registerQuery" type="search" aria-label="Find in this generation" placeholder="Find in this generation…" />
              </label>
            </div>
            <div class="table-scroll">
              <table>
                <thead><tr><th scope="col">Family member</th><th scope="col">Birth year</th><th scope="col">Branch</th><th scope="col">Residence</th></tr></thead>
                <tbody>
                  <tr v-for="person in registerMembers" :key="person.id" :class="{ chosen: person.id === selectedId }">
                    <td><button type="button" @click="selectPerson(person)"><span class="mini-avatar" :class="tone(person)"><AvatarFace :person="person" /></span>{{ fullName(person) }}</button></td>
                    <td>{{ formatBirthDate(person) ?? '—' }}</td><td><span class="branch-tag">{{ person.branch }}</span></td>
                    <td>{{ primaryPlace(person)?.name ?? 'Unrecorded' }}</td>
                  </tr>
                </tbody>
              </table>
              <p v-if="!registerMembers.length" class="muted-text">No matching family members in this generation.</p>
            </div>
          </section>
          <aside class="register-card" aria-label="Selected lineage record">
            <div class="eyebrow">Lineage record</div>
            <template v-if="selected">
              <svg class="wheel" viewBox="0 0 300 245" role="img" :aria-label="'Lineage for ' + fullName(selected)">
                <circle v-for="radius in wheel.rings" :key="radius" class="orbit" cx="150" cy="122" :r="radius" />
                <path v-for="edge in wheel.edges" :key="edge.id" :d="edge.path" :class="{ hot: edge.active }" />
                <circle v-for="node in wheel.nodes" :key="node.id" class="wheel-node" :class="{ hot: ancestors.has(node.id) }"
                  :cx="node.x" :cy="node.y" :r="node.id === selectedId ? 5.5 : 3" />
              </svg>
              <div class="register-bio">
                <div class="eyebrow">Generation {{ roman(selected.generation) }}</div>
                <h2>{{ selected.firstName }}<br /><em>{{ selected.lastName }}</em></h2>
                <div class="reg-facts"><span><Icon name="clock" :size="15" />{{ lifeDates(selected) }}</span>
                  <span v-if="selectedPlace"><Icon name="pin" :size="15" />{{ selectedPlace.name }}</span></div>
                <button type="button" aria-haspopup="dialog" @click="openTreeRecord(selected)">View full record <Icon name="next" :size="15" /></button>
              </div>
            </template>
            <p v-else class="muted-text">Select an entry to see its lineage.</p>
          </aside>
        </div>
      </template>
    </main>

    <footer v-if="archive">
      <div class="foot-inner"><span><AppLogo decorative variant="badge" class="archive-badge" />{{ archive.name }} archive</span><span v-if="archive.illustrative">Illustrative family records</span></div>
    </footer>

    <AppDialog v-model:open="recordOpen" :title="recordPerson ? fullName(recordPerson) : (selectedPlace?.name || 'Location records')" size="small">
      <template #body>
      <template v-if="recordPerson">
        <span class="eyebrow">Family record · Generation {{ roman(recordPerson.generation) }}</span>
        <span class="branch-tag">{{ recordPerson.branch }}</span>
        <p v-if="recordDetails?.biography" class="record-bio">{{ recordDetails.biography }}</p>
        <p v-else-if="recordPending && !archive?.illustrative" role="status">Loading profile details…</p>
        <p v-else-if="recordError" role="status">The full profile is unavailable.</p>
        <div class="dialog-fields">
          <div class="dialog-row"><span>Life dates</span><b>{{ lifeDates(recordPerson) }}</b></div>
          <div v-for="residence in recordPerson.residences" :key="residence.id" class="dialog-row">
            <span>{{ residence.kind === 'current' ? 'Current residence' : 'Historical residence' }}</span>
            <b>{{ placeLabel(placesById.get(residence.placeId)) }}</b>
          </div>
          <div v-if="recordPerson.relationLabel" class="dialog-row"><span>Relationship</span><b>{{ recordPerson.relationLabel }}</b></div>
          <div v-if="recordPerson.partnerIds.length" class="dialog-row"><span>Partner</span><b>{{ relatives(recordPerson.partnerIds).map(fullName).join(', ') }}</b></div>
          <div v-if="recordPerson.parentIds.length" class="dialog-row"><span>Parents</span><b>{{ relatives(recordPerson.parentIds).map(fullName).join(', ') }}</b></div>
        </div>
        <div class="flex flex-wrap gap-2">
          <UButton type="button" class="dialog-primary" @click="openInLinked(recordPerson)"><Icon name="split" />Trace in linked explorer</UButton>
        </div>
      </template>
      <template v-else-if="selectedPlace">
        <p>{{ selectedPlace.country }} · {{ formatCoordinates(selectedPlace) }}</p>
        <div class="dialog-members">
          <button v-for="resident in pagedResidents" :key="resident.person.id" type="button" @click="openRecord(resident.person, selectedPlaceId)">
            <span class="mini-avatar" :class="tone(resident.person)"><AvatarFace :person="resident.person" /></span>
            <span>{{ fullName(resident.person) }}<small class="member-residence">{{ residenceLabel(resident.kinds) }}</small></span>
            <Icon name="next" :size="14" />
          </button>
        </div>
        <UPagination v-if="visibleResidents.length > residentsPerPage" v-model:page="residentsPage"
          :total="visibleResidents.length" :items-per-page="residentsPerPage" size="sm" aria-label="Location member pages" />
      </template>
      </template>
    </AppDialog>
    <PersonDetailsDialog v-model:open="profileOpen" :person-id="profilePersonId"
      :tree-id="archive?.treeId ?? null" :office-tree-id="officeTreeId" :can-edit="editingRecords && canEditRecords"
      :can-submit-changes="editingRecords && canSubmitChanges" :can-add-memory="canAddMemory"
      show-edit-actions :use-connection-editor="hasConnectionData"
      @add-relative="openAddRelative" @link-relative="openAddRelative('existing')" />
    <AddPersonDialog v-model:open="relativeOpen" :tree-id="officeTreeId" :relative-to="relativeTarget"
      :initial-relationship="initialRelationship" />
    <AppDialog v-model:open="connectionListOpen" :title="selected ? fullName(selected) + ' · Connections' : 'Connections'" size="small">
      <template #body>
        <div class="dialog-members">
          <button v-for="item in personConnections" :key="item.id" type="button" @click="chooseListedConnection(item)">
            <span>{{ connectionTitle(item, preferFamilyTerms) }}<small class="member-residence">{{ connectedName(item) }}</small></span>
            <Icon name="next" :size="15" />
          </button>
          <p v-if="!personConnections.length">No connections recorded in this layer.</p>
        </div>
      </template>
      <template v-if="editingRecords && canEditRecords && selected" #footer>
        <UButton class="dialog-primary" @click="openConnectionEditor(selected)"><Icon name="plus" /> Add connection</UButton>
      </template>
    </AppDialog>
    <AppDialog :open="connectionInspectorOpen" title="Relationship inspector" size="small"
      @update:open="open => { if (!open) clearConnectionSelection() }">
      <template #body>
        <label v-if="inspectedOptions.length > 1" class="connection-choice">
          Connection
          <select v-model="inspectedId">
            <option v-for="item in inspectedOptions" :key="item.id" :value="item.id">{{ connectionOptionLabel(item) }}</option>
          </select>
        </label>
        <ConnectionDetails v-if="inspectedConnection" :connection="inspectedConnection" :from-name="personName(inspectedConnection.fromPersonId)"
          :to-name="personName(inspectedConnection.toPersonId)" :editable="editingRecords && inspectedConnection.canEdit"
          :sibling-label="selectedSiblingBasis" :shared-parents="selectedSharedParents" @edit="editConnection(inspectedConnection)" @person="selectConnectionPerson" />
      </template>
    </AppDialog>
    <FamilyConnectionDialog v-model:open="connectionEditOpen" :anchor-id="editorAnchorId" :people="people"
      :connections="allConnections" :tree-id="officeTreeId" :connection="editingConnection"
      :allow-private="!!archive?.canUsePrivateConnections" :initial-source="editorSource" :initial-role="editorRole"
      :initial-direction="editorDirection" @saved="refreshConnections" />
    <div class="sr" aria-live="polite">
      <template v-if="selected">Selected {{ fullName(selected) }}<template v-if="selectedPlace">, {{ selectedPlace.name }}</template>.</template>
    </div>
  </div>
  </div>
</template>

<script setup lang="ts">
import { useLookupOptions } from '~/composables/usePortalLookups'
const themeOptions = useLookupOptions('tree-themes', [{ value: 'familyid', label: 'Family iD' }, { value: 'heritage', label: 'Heritage' }])

import { formatBirthDate } from '~/utils/birthDate'
import { useQueryClient } from '@tanstack/vue-query'
import { computed, defineComponent, h, nextTick, onBeforeUnmount, onMounted, reactive, ref, shallowRef, toRef, watch, type PropType } from 'vue'
import { useState } from '#imports'
import {
  ArrowLeft, BookOpen, ChevronDown, ChevronRight, Clock, Eye, Flag, Focus, Globe, Hand, Layers3, Link2, LocateFixed,
  MapPin, Minus, Network, PanelRight, Pencil, Plus, RotateCcw, Route, Search, UserRound, Users, X,
} from 'lucide-vue-next'
import { geoInterpolate } from 'd3'
import { treeApiFactory } from './api'
import { partnerKey } from './api/explorer'
import { activeOn, connectionLayers, connectionTitle, displayedInLayer, isSibling, privateLayer, sharedSiblingParents, siblingBasis,
  type ConnectionLayer, type ConnectionRecord, type ConnectionRole } from './api/connections'
import { connectionPaths } from './connectionPaths'
import ConnectionDetails from './ConnectionDetails.vue'
import FamilyConnectionDialog from '~/components/Dialogs/FamilyConnectionDialog.vue'
import AddPersonDialog from '~/components/Dialogs/AddPersonDialog.vue'
import PersonDetailsDialog from '~/components/Dialogs/PersonDetailsDialog.vue'
import type { ExplorerPerson, ExplorerPlace, ExplorerTheme, ExplorerView, RelativeTarget, RelativeType, ResidenceKind, TreeMode } from './api/types'
import { explorerViews, treeModes } from './dashboard-tree.meta'
import { useTreeSearch } from '~/composables/useTreeSearch'
import { filterByWildcard } from '~/utils/wildcardSearch'

const props = withDefaults(defineProps<{
  initialMode?: TreeMode
  illustrative?: boolean
  embeddedInPortal?: boolean
  officeTreeId?: string
}>(), {
  initialMode: 'linked',
  illustrative: false,
  embeddedInPortal: false,
})

const icons = {
  book: BookOpen, down: ChevronDown, next: ChevronRight, clock: Clock, flag: Flag, focus: Focus,
  globe: Globe, hand: Hand, layers: Layers3, link: Link2, target: LocateFixed, pin: MapPin,
  minus: Minus, tree: Network, split: PanelRight, plus: Plus, reset: RotateCcw, route: Route,
  search: Search, user: UserRound, users: Users, close: X,
  eye: Eye, edit: Pencil,
}
const Icon = ({ name, size = 16 }: { name: keyof typeof icons; size?: number }) =>
  h(icons[name], { size, strokeWidth: 1.7, class: 'ico', 'aria-hidden': 'true' })

const theme = useState<ExplorerTheme>('family-explorer-theme', () => 'familyid')
const view = ref<ExplorerView>('linked')
const mode = ref<TreeMode>(props.initialMode)
watch(() => props.initialMode, next => { mode.value = next })

const { searchQuery } = useTreeSearch()
const query = props.officeTreeId ? ref('') : searchQuery
const branch = ref('all')
const generation = ref<number | 'all'>('all')
const placeQuery = ref('')
const country = ref('all')
const registerGeneration = ref(1)
const registerQuery = ref('')
const legendOpen = ref(true)
const connections = ref(true)
const connectionLayer = ref<ConnectionLayer>('family')
const ancestryFocus = ref<'all' | 'maternal' | 'paternal'>('all')
const connectionDate = ref('')
const showHistory = ref(false)
const preferFamilyTerms = ref(true)
const connectionListOpen = ref(false)
const connectionInspectorOpen = ref(false)
const connectionBack = ref<HTMLButtonElement | null>(null)
const connectionEditOpen = ref(false)
const inspectedIds = ref<string[]>([])
const inspectedId = ref<string | null>(null)
const editingConnection = ref<ConnectionRecord | null>(null)
const editorAnchorId = ref('')
const editorSource = ref<'existing' | 'new'>('existing')
const editorDirection = ref<'anchor' | 'other'>('other')
const editorRole = ref<ConnectionRole>('parent')
const queryClient = useQueryClient()
const toast = useToast()
const selectedId = ref<string | null>(null)
const selectedPlaceId = ref<string | null>(null)
const recordId = ref<string | null>(null)
const profilePersonId = ref<string | null>(null)
const profileOpen = ref(false)
const interactionMode = ref<'view' | 'edit'>(props.officeTreeId ? 'edit' : 'view')
const relativeOpen = ref(false)
const relativeTarget = ref<RelativeTarget>()
const initialRelationship = ref<RelativeType>()
const content = ref<HTMLElement | null>(null)
const recordOpen = ref(false)
const camera = reactive({ lat: 10, lon: 16, zoom: 1 })

const officeTreeId = toRef(props, 'officeTreeId')
const serverLayer = computed(() => privateLayer(connectionLayer.value) ? connectionLayer.value : 'family')
const { data: archive, isPending, isError, error, refetch } = treeApiFactory.queries.useExplorer(toRef(props, 'illustrative'), officeTreeId, serverLayer)
const errorStatus = computed(() => (error.value as { status?: number } | null)?.status)
const loadError = computed(() => {
  if (errorStatus.value === 401) return 'Sign in to view your family records.'
  if (errorStatus.value === 403) return 'Your account does not have permission to view this tree.'
  if (errorStatus.value === 404) return 'This family tree is unavailable.'
  return 'We couldn’t load the family tree. Please try again.'
})

const people = computed(() => archive.value?.people ?? [])
const hasConnectionData = computed(() => !!archive.value?.connections)
const allConnections = computed(() => archive.value?.connections ?? [])
const layerOptions = computed(() => connectionLayers.filter(item =>
  !['private', 'research'].includes(item.value) || archive.value?.canUsePrivateConnections))
const visibleConnections = computed(() => allConnections.value.filter(item =>
  displayedInLayer(item, connectionLayer.value) &&
  (showHistory.value || item.fields.role === 'partner' && !connectionDate.value || activeOn(item.fields, connectionDate.value))))
const personConnections = computed(() => visibleConnections.value.filter(item =>
  item.fromPersonId === selectedId.value || item.toPersonId === selectedId.value))
const inspectedOptions = computed(() => visibleConnections.value.filter(item => inspectedIds.value.includes(item.id)))
const inspectedConnection = computed(() => inspectedOptions.value.find(item => item.id === inspectedId.value) ?? inspectedOptions.value[0])
const selectedSibling = computed(() => isSibling(inspectedConnection.value) ? inspectedConnection.value : undefined)
const siblingParticipantIds = computed(() => new Set(selectedSibling.value
  ? [selectedSibling.value.fromPersonId, selectedSibling.value.toPersonId] : []))
const siblingSupport = computed(() => selectedSibling.value
  ? sharedSiblingParents(selectedSibling.value, visibleConnections.value, connectionDate.value) : [])
const selectedSharedParents = computed(() => siblingSupport.value.map(parent => ({
  id: parent.personId, name: personName(parent.personId),
})))
const selectedSiblingBasis = computed(() => {
  const sibling = selectedSibling.value
  if (!sibling || sibling.fields.role === 'step-sibling') return null
  if (!siblingSupport.value.length) return 'Shared parent needs review'
  if (sibling.legacyBond === 'adopted') return 'Shared adoptive parent recorded'
  return siblingBasis(sibling.fromPersonId, sibling.toPersonId, visibleConnections.value, connectionDate.value)
})
const googleMapsEnabled = !!String(useRuntimeConfig().public.googleMapsApiKey || '').trim()
const googleCoordinates = shallowRef(new Map<string, { lat: number, lon: number }>())
const places = computed(() => (archive.value?.places ?? []).map(place => {
  const coordinates = place.googlePlaceId && googleCoordinates.value.get(place.googlePlaceId)
  return coordinates ? { ...place, coordinates } : place
}))
const googlePlaces = computed(() => googleMapsEnabled
  ? places.value.filter((place): place is ExplorerPlace & { googlePlaceId: string } => !!place.googlePlaceId) : [])
const peopleById = computed(() => new Map(people.value.map(person => [person.id, person])))
const placesById = computed(() => new Map(places.value.map(place => [place.id, place])))
const selected = computed(() => peopleById.value.get(selectedId.value ?? '') ?? null)
const selectedPlace = computed(() => placesById.value.get(selectedPlaceId.value ?? '') ?? null)
const viewer = computed(() => peopleById.value.get(archive.value?.viewerId ?? ''))
const recordPerson = computed(() => peopleById.value.get(recordId.value ?? ''))
const liveRecordId = computed(() => archive.value?.illustrative ? null : recordId.value)
const permissions = computed(() => archive.value?.treeId && !archive.value.illustrative ? archive.value.permissions : undefined)
const canViewProfiles = computed(() => !!permissions.value?.canViewProfiles)
const canEditRecords = computed(() => !!permissions.value?.canEditOfficialRecords)
const canSubmitChanges = computed(() => !!permissions.value?.canSubmitChanges)
const canAddMemory = computed(() => editingRecords.value && archive.value?.role === 'owner')
const canSwitchEditMode = computed(() => canEditRecords.value || canSubmitChanges.value)
const { data: recordDetails, isPending: recordPending, isError: recordError } = treeApiFactory.queries.usePerson(liveRecordId, officeTreeId)
const generations = computed(() => [...new Set(people.value.map(person => person.generation))].sort((a, b) => a - b))
const branches = computed(() => [...new Set(people.value.map(person => person.branch))])
const countries = computed(() => [...new Set(places.value.map(place => place.country).filter(Boolean))].sort())
const showTree = computed(() => view.value === 'linked' && mode.value !== 'earth')
const showGlobe = computed(() => view.value === 'atlas' || mode.value !== 'tree')
const showLocationDetails = computed(() => view.value === 'atlas' || (view.value === 'linked' && mode.value === 'earth'))
const editingRecords = computed(() => canSwitchEditMode.value && (showTree.value || view.value === 'register') && interactionMode.value === 'edit')
const editingTree = computed(() => editingRecords.value && showTree.value)

let openedTreeId: string | null = null
watch(() => archive.value?.treeId, id => {
  if (!id || id === openedTreeId) return
  openedTreeId = id
  interactionMode.value = props.officeTreeId ? 'edit' : 'view'
  profileOpen.value = false
})
watch(connectionLayer, clearConnectionSelection)
watch(inspectedConnection, item => {
  if (!item && inspectedIds.value.length) clearConnectionSelection()
})
watch(canViewProfiles, allowed => { if (!allowed) profileOpen.value = false })
watch(editingRecords, enabled => { if (!enabled) relativeOpen.value = false })

const fullName = (person: ExplorerPerson) => [person.firstName, person.lastName].filter(Boolean).join(' ')
const initials = (person: ExplorerPerson) => (person.firstName.charAt(0) + person.lastName.charAt(0)).toUpperCase()
const plural = (count: number, noun: string) => count + ' ' + noun + (count === 1 ? '' : 's')
const clamp = (number: number, min: number, max: number) => Math.min(max, Math.max(min, number))
const normalise = (text: string) => text.trim().toLocaleLowerCase()

function roman(value: number) {
  const symbols = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'],
    [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']] as const
  let result = ''
  for (const [number, symbol] of symbols) {
    result += symbol.repeat(Math.floor(value / number))
    value %= number
  }
  return result
}

function lifeDates(person: ExplorerPerson) {
  const birth = formatBirthDate(person)
  if (birth && person.deathYear) return birth + ' – ' + person.deathYear
  if (birth) return 'b. ' + birth
  if (person.deathYear) return 'd. ' + person.deathYear
  return 'Dates unrecorded'
}

function formatCoordinates(place: ExplorerPlace) {
  if (!place.coordinates) return 'Coordinates unrecorded'
  const { lat, lon } = place.coordinates
  return (place.approximate ? 'Approx. ' : '') + Math.abs(lat).toFixed(2) + '° ' + (lat < 0 ? 'S' : 'N') +
    ' · ' + Math.abs(lon).toFixed(2) + '° ' + (lon < 0 ? 'W' : 'E')
}

function placeLabel(place?: ExplorerPlace | null) {
  return place ? [...new Set([place.name, place.region, place.country].filter(Boolean))].join(', ') : 'Unrecorded'
}

function primaryPlace(person: ExplorerPerson) {
  const residence = person.residences.find(item => item.kind === 'current') ?? person.residences[0]
  return residence ? placesById.value.get(residence.placeId) : undefined
}

function residenceLabel(kinds: ResidenceKind[]) {
  if (kinds.length > 1) return 'Current and historical'
  return kinds.includes('current') ? 'Current' : 'Historical'
}

const selectedResidenceKind = computed(() =>
  selected.value?.residences.find(item => item.placeId === selectedPlaceId.value && item.kind === 'current')?.kind ??
  selected.value?.residences.find(item => item.placeId === selectedPlaceId.value)?.kind
)

const totemNames = ['ndlovu', 'ngwenya', 'iBhubesi', 'uKhozi', 'iNgwe', 'iNyathi', 'uBhejane', 'iMpala', 'uFudu', 'iMvubu', 'iDube', 'iNdwe']
const totemAssets = new Map(totemNames.flatMap(name => {
  const url = '/images/totems/' + name + '.svg'
  return [[name.toLowerCase(), url], [name.replace(/^[iu](?=[A-Z])/, '').toLowerCase(), url]]
}))
const failedImages = reactive(new Set<string>())

const AvatarFace = defineComponent({
  props: {
    person: { type: Object as PropType<ExplorerPerson>, required: true },
    showTotem: { type: Boolean, default: true },
  },
  setup(props) {
    return () => {
      const person = props.person
      const totem = person.totemKey?.trim().toLowerCase()
      const image = [person.profileImageUrl, props.showTotem && totem ? totemAssets.get(totem) : null]
        .find(url => url && !failedImages.has(url))
      return image
        ? h('img', { src: image, alt: '', class: 'avatar-image', decoding: 'async', onError: () => failedImages.add(image) })
        : h('span', { 'aria-hidden': 'true' }, initials(person))
    }
  },
})

function tone(person: ExplorerPerson) {
  let hash = 0
  for (const letter of person.id) hash = (Math.imul(hash, 31) + letter.charCodeAt(0)) >>> 0
  return 'tone-' + hash % 9
}

function relatives(ids: string[]) {
  return ids.flatMap(id => {
    const person = peopleById.value.get(id)
    return person ? [person] : []
  })
}

const matchingPeople = computed(() => {
  const eligible = people.value.filter(person =>
    (branch.value === 'all' || person.branch === branch.value) &&
    (generation.value === 'all' || person.generation === generation.value))
  if (!query.value.trim()) return eligible
  const searchable = eligible.map(person => ({
    name: fullName(person), branch: person.branch, totem: person.totemKey ?? '',
  }))
  const matches = new Set(filterByWildcard(searchable, query.value))
  return eligible.filter((_, index) => matches.has(searchable[index]!))
})
const matchingIds = computed(() => new Set(matchingPeople.value.map(person => person.id)))
const focusablePersonId = computed(() => selectedId.value && matchingIds.value.has(selectedId.value)
  ? selectedId.value : matchingPeople.value[0]?.id)
const matchingGenerationRows = computed(() => {
  const rows = new Map<number, ExplorerPerson[]>()
  for (const person of matchingPeople.value) {
    const members = rows.get(person.generation) ?? []
    members.push(person)
    rows.set(person.generation, members)
  }
  return [...rows].sort(([first], [second]) => first - second).map(([generation, members]) => ({ generation, members }))
})

const registerMembers = computed(() => (peopleByGeneration.value.get(registerGeneration.value) ?? []).filter(person =>
  normalise(fullName(person)).includes(normalise(registerQuery.value))))

const origin = computed(() => {
  const oldest = people.value.filter(person => person.generation === generations.value[0])
  return oldest.map(primaryPlace).find(place => place?.coordinates) ?? places.value.find(place => place.coordinates)
})
const heading = computed(() => view.value === 'atlas' ? 'The family atlas'
  : view.value === 'register' ? 'The generation register' : archive.value?.name ?? 'Family explorer')
const archiveSummary = computed(() => {
  const place = origin.value?.name
  return plural(generations.value.length, 'generation') + ' across ' + plural(places.value.length, 'recorded location') +
    (place ? ', including ' + place + '.' : '.')
})
const birthRange = computed(() => {
  const years = people.value.flatMap(person => person.birthYear ? [person.birthYear] : [])
  if (!years.length) return null
  const first = Math.min(...years)
  const last = Math.max(...years)
  return first === last ? String(first) : first + '–' + last
})
const metrics = computed(() => [
  { icon: 'users', label: 'Family members', value: people.value.length },
  { icon: 'layers', label: 'Generations', value: generations.value.length },
  { icon: 'pin', label: 'Locations', value: places.value.length },
  { icon: 'flag', label: 'Countries', value: countries.value.length },
] as const)

interface Resident {
  person: ExplorerPerson
  kinds: ResidenceKind[]
}

const residentsByPlace = computed(() => {
  const byPlace = new Map<string, Resident[]>()
  for (const person of matchingPeople.value) {
    for (const residence of person.residences) {
      if (connectionDate.value && !activeOn(residence, connectionDate.value)) continue
      const residents = byPlace.get(residence.placeId) ?? []
      const existing = residents.at(-1)
      if (existing?.person.id === person.id) {
        if (!existing.kinds.includes(residence.kind)) existing.kinds.push(residence.kind)
      } else {
        residents.push({ person, kinds: [residence.kind] })
        byPlace.set(residence.placeId, residents)
      }
    }
  }
  return byPlace
})
const mapPlaces = computed(() => places.value.flatMap(place => {
  const members = residentsByPlace.value.get(place.id)
  if (!members?.length) return []
  if (view.value === 'atlas' && (
    (country.value !== 'all' && country.value !== place.country) ||
    !normalise(placeLabel(place)).includes(normalise(placeQuery.value))
  )) return []
  return [{ place, members }]
}))
const visibleResidents = computed(() =>
  mapPlaces.value.find(({ place }) => place.id === selectedPlaceId.value)?.members ?? [])
const residentsPerPage = 6
const residentsPage = ref(1)
const pagedResidents = computed(() => {
  const start = (residentsPage.value - 1) * residentsPerPage
  return visibleResidents.value.slice(start, start + residentsPerPage)
})
watch(visibleResidents, () => { residentsPage.value = 1 })

const mappedPlaces = computed(() => mapPlaces.value.flatMap(({ place, members }) =>
  place.coordinates ? [{ place, coordinates: place.coordinates, count: members.length,
    historical: members.every(resident => !resident.kinds.includes('current')) }] : []))
const unmappedPlaceCount = computed(() => mapPlaces.value.length - mappedPlaces.value.length)
const hasApproximatePlaces = computed(() => mappedPlaces.value.some(({ place }) => place.approximate))
const matchingGooglePlaceIds = computed(() => new Set(mapPlaces.value.flatMap(({ place }) => place.googlePlaceId ? [place.id] : [])))

function plotGooglePlace(id: string, coordinates: { lat: number, lon: number }) {
  if (!googlePlaces.value.some(place => place.googlePlaceId === id)) return
  const previous = googleCoordinates.value.get(id)
  if (previous?.lat === coordinates.lat && previous.lon === coordinates.lon) return
  googleCoordinates.value = new Map(googleCoordinates.value).set(id, coordinates)
  if (selectedPlace.value?.googlePlaceId === id && !previous) Object.assign(camera, coordinates)
}

watch(archive, (next, previous) => {
  if (!next) return
  const previousPlace = previous?.places.find(place => place.id === selectedPlaceId.value)
  const person = selected.value ?? viewer.value ?? people.value[0]
  selectedId.value = person?.id ?? null
  if (!person?.residences.some(item => item.placeId === selectedPlaceId.value)) {
    selectedPlaceId.value = person ? primaryPlace(person)?.id ?? null : null
  }
  if (!generations.value.includes(registerGeneration.value)) registerGeneration.value = person?.generation ?? 1

  const coordinates = selectedPlace.value?.coordinates
  if (next && (next.treeId !== previous?.treeId || next.illustrative !== previous?.illustrative)) {
    const firstVisible = coordinates ?? mappedPlaces.value[0]?.coordinates
    if (firstVisible) Object.assign(camera, firstVisible)
  } else if (coordinates && (previousPlace?.id !== selectedPlaceId.value ||
    coordinates.lat !== previousPlace?.coordinates?.lat || coordinates.lon !== previousPlace?.coordinates?.lon)) {
    Object.assign(camera, coordinates)
  }
}, { immediate: true })

watch([matchingPeople, mapPlaces, showLocationDetails, view], ([matches, groups, locationDetails, currentView]) => {
  if (currentView === 'register' || isPending.value) return
  if (!matches.length) {
    selectedId.value = null
    selectedPlaceId.value = null
    recordOpen.value = false
    return
  }
  if (!matchingIds.value.has(selectedId.value ?? '')) {
    const person = matches.find(item => item.id === viewer.value?.id) ?? matches[0]
    if (person) selectPerson(person)
  }
  if (locationDetails && !groups.some(({ place }) => place.id === selectedPlaceId.value)) {
    const first = groups.find(({ place }) => place.coordinates) ?? groups[0]
    if (first) selectPlace(first.place)
    else selectedPlaceId.value = null
  }
}, { flush: 'post' })

watch(view, next => {
  if (next === 'register') selectRegisterGeneration(selected.value?.generation ?? generations.value[0] ?? 1)
})

function selectRegisterGeneration(level: number) {
  registerGeneration.value = level
  if (selected.value?.generation === level) return
  const person = registerMembers.value[0] ?? peopleByGeneration.value.get(level)?.[0]
  if (person) selectPerson(person)
}

function selectPerson(person: ExplorerPerson, atPlace: string | null = null, recenter = true) {
  if (selectedId.value !== person.id) clearConnectionSelection()
  selectedId.value = person.id
  const place = atPlace && person.residences.some(item => item.placeId === atPlace)
    ? placesById.value.get(atPlace) : primaryPlace(person)
  selectedPlaceId.value = place?.id ?? null
  if (place?.coordinates && recenter) Object.assign(camera, place.coordinates)
}

function selectPlace(place: ExplorerPlace, recenter = true) {
  const residents = residentsByPlace.value.get(place.id) ?? []
  const person = residents.find(item => item.person.id === selectedId.value)?.person ?? residents[0]?.person
  if (!person) return
  selectPerson(person, place.id, recenter)
  revealTreePerson(person)
}

function pickMarker(id: string) {
  const place = placesById.value.get(id)
  if (place) selectPlace(place, false)
}

function changeLocation(event: Event) {
  const place = placesById.value.get((event.target as HTMLSelectElement).value)
  if (place) selectPlace(place)
}

function clearFilters() {
  query.value = ''
  branch.value = 'all'
  generation.value = 'all'
}

function selectFirstMatch() {
  if (matchingPeople.value[0]) centrePerson(matchingPeople.value[0])
}

function openRecord(person: ExplorerPerson, atPlace: string | null = null) {
  selectPerson(person, atPlace, !atPlace)
  recordId.value = person.id
  recordOpen.value = true
}

function openTreeRecord(person: ExplorerPerson) {
  if (!canViewProfiles.value || person.isPrivateRecord) return openRecord(person)
  selectPerson(person)
  recordOpen.value = false
  profilePersonId.value = person.id
  profileOpen.value = true
}

function chooseRelative(person: ExplorerPerson) {
  centrePerson(person)
  if (editingTree.value) openTreeRecord(person)
}

async function openAddRelative(source: 'new' | 'existing' = 'new') {
  const target = peopleById.value.get(profilePersonId.value ?? '')
  if (!target) return
  if (!hasConnectionData.value) return openRelativeFor(target)
  profileOpen.value = false
  await nextTick()
  await openConnectionEditor(target, undefined, source)
}

function openStandalonePerson() {
  if (!props.officeTreeId || !canEditRecords.value) return
  relativeTarget.value = undefined
  initialRelationship.value = undefined
  relativeOpen.value = true
}

async function openRelativeFor(target: ExplorerPerson, relationship?: RelativeType) {
  if (!editingRecords.value || !canEditRecords.value) return
  if (hasConnectionData.value) {
    profileOpen.value = false
    await nextTick()
    openConnectionEditor(target, relationship)
    return
  }

  relativeTarget.value = {
    id: target.id, name: fullName(target), totemKey: target.totemKey, profileImageUrl: target.profileImageUrl, gender: target.gender,
    motherId: target.motherId, fatherId: target.fatherId, partnerIds: target.partnerIds,
  }
  initialRelationship.value = relationship
  profileOpen.value = false
  await nextTick()
  relativeOpen.value = true
}

function personName(id: string) {
  const person = peopleById.value.get(id)
  return person ? fullName(person) : ''
}

function shortPersonName(id: string) {
  return peopleById.value.get(id)?.firstName || personName(id)
}

function connectedName(item: ConnectionRecord) {
  return personName(item.fromPersonId === selectedId.value ? item.toPersonId : item.fromPersonId)
}

function connectionOptionLabel(item: ConnectionRecord) {
  return [personName(item.fromPersonId), connectionTitle(item, preferFamilyTerms.value), personName(item.toPersonId)].join(' · ')
}

function clearConnectionSelection() {
  inspectedIds.value = []
  inspectedId.value = null
  connectionInspectorOpen.value = false
}

function returnToSelectedPerson() {
  clearConnectionSelection()
  nextTick(() => {
    if (selected.value) focusTreePerson(selected.value)
    else treeViewport.value?.focus({ preventScroll: true })
  })
}

function inspectConnections(ids: string[]) {
  inspectedIds.value = ids
  inspectedId.value = ids[0] ?? null
  if (mode.value !== 'tree') connectionInspectorOpen.value = true
  else nextTick(() => connectionBack.value?.focus({ preventScroll: true }))
}

async function chooseListedConnection(item: ConnectionRecord) {
  connectionListOpen.value = false
  await nextTick()
  inspectConnections([item.id])
}

function selectConnectionPerson(id: string) {
  const person = peopleById.value.get(id)
  if (!person) return
  clearConnectionSelection()
  centrePerson(person)
}

async function openConnectionEditor(person: ExplorerPerson, relationship?: RelativeType, source: 'new' | 'existing' = relationship ? 'new' : 'existing') {
  editorAnchorId.value = person.id
  editingConnection.value = null
  editorSource.value = source
  editorRole.value = relationship === 'Partner' ? 'partner' : relationship === 'Sibling' ? 'sibling' : 'parent'
  editorDirection.value = relationship === 'Child' ? 'anchor' : 'other'
  connectionListOpen.value = false
  await nextTick()
  connectionEditOpen.value = true
}

async function editConnection(item: ConnectionRecord) {
  if (!editingRecords.value || !item.canEdit) return
  editorAnchorId.value = item.fromPersonId
  editingConnection.value = item
  connectionInspectorOpen.value = false
  await nextTick()
  connectionEditOpen.value = true
}

async function refreshConnections(result: { personId?: string | null }) {
  await Promise.all(['tree', 'people', 'dashboard', 'activity', 'person'].map(key =>
    queryClient.invalidateQueries({ queryKey: [key] })))
  if (result.personId) {
    const person = peopleById.value.get(result.personId)
    if (person) centrePerson(person)
  }
  toast.add({ title: 'Relationship saved' })
}

function openPlaceRecords() {
  recordId.value = null
  recordOpen.value = true
}

watch(recordOpen, open => { if (!open) recordId.value = null })

function openInLinked(person: ExplorerPerson) {
  recordOpen.value = false
  if (!matchingIds.value.has(person.id)) clearFilters()
  view.value = 'linked'
  mode.value = 'linked'
  selectPerson(person, selectedPlaceId.value)
  nextTick(() => {
    revealTreePerson(person)
    focusTreePerson(person)
  })
}

const childrenByParent = computed(() => {
  const children = new Map<string, ExplorerPerson[]>()
  for (const person of people.value) {
    for (const parentId of person.parentIds) {
      const list = children.get(parentId) ?? []
      list.push(person)
      children.set(parentId, list)
    }
  }
  return children
})

function lineage(person: ExplorerPerson) {
  const path: ExplorerPerson[] = []
  const seen = new Set<string>()
  let ancestor: ExplorerPerson | undefined = person
  while (ancestor && !seen.has(ancestor.id)) {
    path.unshift(ancestor)
    seen.add(ancestor.id)
    const parentId: string | undefined = ancestorIds(ancestor.id)[0]
    ancestor = parentId ? peopleById.value.get(parentId) : undefined
  }
  return path
}

const ancestryRecords = computed(() => {
  const connections = hasConnectionData.value ? visibleConnections.value : []
  const graph = new Map<string, ConnectionRecord[]>()
  for (const connection of connections) {
    if (!connection.isParentage || !activeOn(connection.fields, connectionDate.value)) continue
    const list = graph.get(connection.toPersonId) ?? []
    list.push(connection)
    graph.set(connection.toPersonId, list)
  }
  return graph
})

function ancestorIds(id: string) {
  if (!hasConnectionData.value) return peopleById.value.get(id)?.parentIds ?? []
  const available = ancestryRecords.value.get(id) ?? []
  return [...new Set(available.filter(record => ancestryFocus.value === 'all' || id !== selectedId.value ||
    record.fields.side === ancestryFocus.value).map(record => record.fromPersonId))]
}

const selectedLineage = computed(() => selected.value ? lineage(selected.value) : [])
const ancestors = computed(() => {
  const visited = new Set<string>()
  const pending = selectedId.value ? [selectedId.value] : []
  while (pending.length) {
    const id = pending.pop()!
    if (visited.has(id)) continue
    visited.add(id)
    pending.push(...ancestorIds(id))
  }
  return visited
})

const immediateFamily = computed(() => selected.value ? [
  { label: 'Parents', members: relatives(selected.value.parentIds) },
  { label: selected.value.partnerIds.length > 1 ? 'Partners' : 'Partner', members: relatives(selected.value.partnerIds) },
  ...(selected.value.siblingIds.length ? [{ label: 'Siblings', members: relatives(selected.value.siblingIds) }] : []),
  { label: 'Children', members: childrenByParent.value.get(selected.value.id) ?? [] },
] : [])

interface Point { x: number; y: number }

const treeMetrics = { sidePad: 101, baseGap: 166, siblingGap: 132, partnerGap: 143,
  rowHeight: 212, topPad: 87, bottomPad: 113, minWidth: 760, minHeight: 270, laneStep: 26, avatarRadius: 38 }
const rowY = (index: number) => treeMetrics.topPad + index * treeMetrics.rowHeight

function trackLabel(level: number) {
  if (!viewer.value) return 'Generation ' + roman(level)
  const gap = level - viewer.value.generation
  if (!gap) return 'Your generation'
  const depth = Math.abs(gap)
  const noun = gap < 0 ? 'parent' : 'child'
  const term = depth === 1 ? noun : 'great-'.repeat(Math.min(depth - 2, 5)) + 'grand' + noun
  return term.charAt(0).toUpperCase() + term.slice(1) + ' track'
}

interface TreeUnit {
  id: string
  members: ExplorerPerson[]
  parentUnits: string[]
  childUnits: string[]
  base: number
  rank: number
  centre: number
  half: number
}

const peopleByGeneration = computed(() => {
  const rows = new Map<number, ExplorerPerson[]>()
  for (const person of people.value) {
    const row = rows.get(person.generation) ?? []
    row.push(person)
    rows.set(person.generation, row)
  }
  return rows
})

const layout = computed(() => {
  const m = treeMetrics
  const positions = new Map<string, Point>()
  const units = new Map<string, TreeUnit>()
  const personUnit = new Map<string, TreeUnit>()
  const rows = generations.value.map(level => {
    const row: TreeUnit[] = []
    for (const person of peopleByGeneration.value.get(level) ?? []) {
      if (personUnit.has(person.id)) continue
      const partner = relatives(person.partnerIds).find(candidate => candidate.generation === level && !personUnit.has(candidate.id))
      const members = partner ? [person, partner] : [person]
      const unit: TreeUnit = { id: person.id, members, parentUnits: [], childUnits: [], base: row.length,
        rank: row.length, centre: row.length * m.baseGap, half: partner ? m.partnerGap / 2 : 0 }
      row.push(unit)
      units.set(unit.id, unit)
      for (const member of members) personUnit.set(member.id, unit)
    }
    return row
  })

  for (const unit of units.values()) {
    const parents = new Set(unit.members.flatMap(person => person.parentIds)
      .flatMap(id => {
        const parent = personUnit.get(id)
        return parent && parent.id !== unit.id ? [parent.id] : []
      }))
    unit.parentUnits = [...parents].sort()
    for (const id of unit.parentUnits) units.get(id)?.childUnits.push(unit.id)
  }

  function orderByNeighbours(row: TreeUnit[], field: 'parentUnits' | 'childUnits') {
    const rank = (unit: TreeUnit) => unit[field].length
      ? unit[field].reduce((sum, id) => sum + (units.get(id)?.rank ?? 0), 0) / unit[field].length
      : unit.rank
    row.sort((first, second) => rank(first) - rank(second) || first.base - second.base)
    row.forEach((unit, index) => { unit.rank = index })
  }

  // Sweep the recorded connections in both directions to reduce crossings.
  for (let pass = 0; pass < 4; pass++) {
    rows.slice(1).forEach(row => orderByNeighbours(row, 'parentUnits'))
    rows.slice(0, -1).reverse().forEach(row => orderByNeighbours(row, 'childUnits'))
  }

  function gap(first: TreeUnit, second: TreeUnit) {
    const siblings = first.parentUnits.length && first.parentUnits.join('|') === second.parentUnits.join('|')
    const distance = (siblings ? m.siblingGap : m.baseGap) + first.half + second.half
    return Math.ceil(distance / m.laneStep) * m.laneStep
  }

  // Place descendants first, then tighten each row around its children's centres.
  for (const row of [...rows].reverse()) {
    row.forEach((unit, index) => {
      const centres = unit.childUnits.map(id => units.get(id)?.centre ?? 0)
      const desired = centres.length ? centres.reduce((sum, x) => sum + x, 0) / centres.length : index * m.baseGap
      const previous = row[index - 1]
      const minimum = previous ? previous.centre + gap(previous, unit) : 0
      unit.centre = Math.max(minimum, Math.round(desired / m.laneStep) * m.laneStep)
    })
    for (let index = row.length - 2; index >= 0; index--) {
      const unit = row[index]!
      const next = row[index + 1]!
      unit.centre = Math.min(unit.centre, next.centre - gap(unit, next))
    }
    const first = row[0]
    const shift = first ? Math.max(0, Math.ceil((first.half - first.centre) / m.laneStep) * m.laneStep) : 0
    row.forEach(unit => { unit.centre += shift })
  }

  rows.forEach((row, index) => row.forEach(unit => unit.members.forEach((person, memberIndex) => {
    positions.set(person.id, { x: unit.centre - unit.half + memberIndex * m.partnerGap, y: rowY(index) })
  })))
  // Align a lone child with its sole recorded parent when the row has room.
  for (const row of rows) {
    const unit = row.length === 1 ? row[0] : undefined
    const person = unit?.members.length === 1 ? unit.members[0] : undefined
    if (!person || person.parentIds.length !== 1) continue
    const child = positions.get(person.id)
    const parent = positions.get(person.parentIds[0]!)
    if (child && parent && child.y === parent.y + m.rowHeight) child.x = parent.x
  }

  let left = Infinity
  let right = -Infinity
  for (const { x } of positions.values()) {
    left = Math.min(left, x)
    right = Math.max(right, x)
  }
  const span = positions.size ? right - left : 0
  const width = Math.max(m.minWidth, span + 2 * m.sidePad)
  for (const position of positions.values()) position.x += (width - span) / 2 - left

  return {
    positions,
    width,
    height: Math.max(m.minHeight, rowY(Math.max(0, rows.length - 1)) + m.bottomPad),
  }
})
const nodeOffsets = reactive(new Map<string, number>())
const treePositions = computed(() => new Map([...layout.value.positions].map(([id, point]) =>
  [id, { x: point.x + (nodeOffsets.get(id) ?? 0), y: point.y }],
)))
const treeNodes = computed(() => people.value.flatMap(person => {
  const point = treePositions.value.get(person.id)
  return point ? [{ person, ...point }] : []
}))

const connectionKinds = computed(() => new Set(Object.values(archive.value?.relationshipBonds ?? {})))
const drawableConnections = computed<ConnectionRecord[]>(() => {
  if (hasConnectionData.value) return visibleConnections.value

  // Preserve the canvas for illustrative trees and older tree responses.
  const bonds = archive.value?.relationshipBonds ?? {}
  const make = (fromPersonId: string, toPersonId: string, role: 'parent' | 'partner'): ConnectionRecord => {
    const pair = partnerKey(fromPersonId, toPersonId)
    const id = (role === 'partner' && archive.value?.partnerRelationshipIds[pair]) ||
      `${role}:${fromPersonId}:${toPersonId}`
    return {
      id, fromPersonId, toPersonId, fields: { role, evidence: 'reported', visibility: 'family', side: 'neutral' },
      canEdit: false, isLegacy: true, label: role, layer: 'family', isParentage: role === 'parent',
      legacyBond: bonds[pair],
    }
  }
  return people.value.flatMap(person => [
    ...person.parentIds.map(parent => make(parent, person.id, 'parent')),
    ...person.partnerIds.filter(id => person.id < id).map(partner => make(person.id, partner, 'partner')),
  ])
})

const inspectedRouteIds = computed(() => {
  const item = inspectedConnection.value
  if (selectedSibling.value)
    return new Set(siblingSupport.value.flatMap(parent => [...parent.fromConnectionIds, ...parent.toConnectionIds]))
  if (item) return new Set([item.id])
  return new Set(drawableConnections.value.filter(record => record.isParentage &&
    ancestors.value.has(record.toPersonId) && ancestorIds(record.toPersonId).includes(record.fromPersonId) &&
    activeOn(record.fields, connectionDate.value)).map(record => record.id))
})

const routedConnections = computed(() => connectionPaths(drawableConnections.value, treePositions.value, {
  rowHeight: treeMetrics.rowHeight, avatarRadius: treeMetrics.avatarRadius, captionBottom: treeCaptionBottom.value,
}))
const treeEdges = computed(() => routedConnections.value.map(edge => ({
  ...edge, active: edge.connectionIds?.some(id => inspectedRouteIds.value.has(id)),
})))

const wheel = computed(() => {
  const rings = generations.value.map((_, index, rows) => 105 * (index + 1) / rows.length)
  const nodes = generations.value.flatMap((level, index) => {
    const radius = rings[index] ?? 0
    const row = peopleByGeneration.value.get(level) ?? []
    return row.map((person, position) => {
      const angle = 2 * Math.PI * position / row.length - Math.PI / 2
      return { id: person.id, person, x: 150 + radius * Math.cos(angle), y: 122 + radius * Math.sin(angle) }
    })
  })
  const points = new Map(nodes.map(node => [node.id, node]))
  const edges = nodes.flatMap(node => node.person.parentIds.flatMap(id => {
    const parent = points.get(id)
    return parent ? [{ id: id + ':' + node.id, path: ['M', parent.x, parent.y, 'L', node.x, node.y].join(' '),
      active: ancestors.value.has(node.id) && ancestors.value.has(id) }] : []
  }))
  return { rings, nodes, edges }
})

const treeViewport = ref<HTMLElement | null>(null)
const treeOffset = reactive<Point>({ x: 0, y: 0 })
const treeZoom = ref(1)
const treeLabelSize = computed(() => Math.max(16, 11 / treeZoom.value))
const treeDateSize = computed(() => Math.max(13, 9.5 / treeZoom.value))
const treeCaptionBottom = computed(() => treeMetrics.avatarRadius + (compactTrackLabels.value ? 5 :
  18 + Math.ceil(1.14 * treeLabelSize.value + 1.12 * treeDateSize.value)))
const trackSpacing = computed(() => treeMetrics.rowHeight * treeZoom.value)
const compactTrackLabels = computed(() => trackSpacing.value < 58)
const visibleTrackLabels = computed(() => {
  const stride = Math.max(1, Math.ceil(18 / trackSpacing.value))
  return generations.value.flatMap((level, index) => index % stride === 0 ? [{ level, y: rowY(index) }] : [])
})
const quickRelationships = computed<RelativeType[]>(() => {
  const person = selected.value
  if (!person || !editingTree.value || !canEditRecords.value) return []
  const choices: RelativeType[] = []
  if (hasConnectionData.value || person.parentIds.length < 2) choices.push('Parent')
  if (hasConnectionData.value || !person.partnerIds.length) choices.push('Partner')
  choices.push('Sibling', 'Child')
  return choices
})

let treeObserver: ResizeObserver | undefined
let fitActive = true
const treePointers = new Map<number, Point>()
let treeGesture: { id: number; personId?: string; start: Point; origin: Point; moved: boolean } | null = null
let lastPinch: { midpoint: Point; distance: number } | null = null
let suppressNodeClick = false

function fitTree() {
  const viewport = treeViewport.value
  if (!viewport) return
  fitActive = true
  const width = viewport.clientWidth
  const height = viewport.clientHeight
  const scale = Math.min(1.08, (width - 12) / layout.value.width, (height - 12) / layout.value.height)
  if (scale <= 0) return
  treeZoom.value = scale
  treeOffset.x = (width - layout.value.width * scale) / 2
  treeOffset.y = (height - layout.value.height * scale) / 2
}

function zoomTree(factor: number, anchor?: Point) {
  const viewport = treeViewport.value
  if (!viewport) return
  fitActive = false
  const target = anchor ?? { x: viewport.clientWidth / 2, y: viewport.clientHeight / 2 }
  const oldScale = treeZoom.value
  const scale = clamp(oldScale * factor, Math.min(0.42, oldScale), 1.8)
  treeOffset.x = target.x - (target.x - treeOffset.x) * scale / oldScale
  treeOffset.y = target.y - (target.y - treeOffset.y) * scale / oldScale
  treeZoom.value = scale
}

function treePoint(event: MouseEvent) {
  const rect = treeViewport.value?.getBoundingClientRect()
  return rect ? { x: event.clientX - rect.left, y: event.clientY - rect.top } : null
}

function wheelTree(event: WheelEvent) {
  const point = treePoint(event)
  if (point && event.deltaY) zoomTree(event.deltaY < 0 ? 1.08 : 0.92, point)
}

function centreTreeAt(point: Point, viewport: HTMLElement) {
  fitActive = false
  treeOffset.x = viewport.clientWidth / 2 - point.x * treeZoom.value
  treeOffset.y = viewport.clientHeight / 2 - point.y * treeZoom.value
}

function revealTreePerson(person: ExplorerPerson) {
  const viewport = treeViewport.value
  const point = treePositions.value.get(person.id)
  if (!viewport || !point) return
  const x = treeOffset.x + point.x * treeZoom.value
  const y = treeOffset.y + point.y * treeZoom.value
  if (x < 36 || x > viewport.clientWidth - 36 || y < 36 || y > viewport.clientHeight - 46) centreTreeAt(point, viewport)
}

function focusTreePerson(person: ExplorerPerson) {
  const viewport = treeViewport.value
  const node = viewport?.querySelector<HTMLButtonElement>('[data-person="' + CSS.escape(person.id) + '"]:not(:disabled)')
  const target = node ?? viewport
  target?.focus({ preventScroll: true })
}

function centrePerson(person: ExplorerPerson) {
  selectPerson(person)
  const viewport = treeViewport.value
  const point = treePositions.value.get(person.id)
  if (viewport && point) centreTreeAt(point, viewport)
}

function treeKeys(event: KeyboardEvent) {
  if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return
  const key = event.key
  if (key === 'Home' || key === '+' || key === '=' || key === '-' || key === 'Escape') {
    event.preventDefault()
    if (key === 'Home') fitTree()
    else if (key === 'Escape') {
      if (inspectedConnection.value) clearConnectionSelection()
      else {
        selectedId.value = null
        selectedPlaceId.value = null
      }
    } else zoomTree(key === '-' ? 1 / 1.25 : 1.25)
    return
  }

  const focusedId = (event.target as HTMLElement | null)?.dataset.person
  const current = peopleById.value.get(focusedId ?? focusablePersonId.value ?? '')
  if (!current) return
  if (key === 'Enter') {
    event.preventDefault()
    openTreeRecord(current)
    return
  }
  if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(key)) return
  event.preventDefault()
  if (event.shiftKey) {
    fitActive = false
    treeOffset.x += key === 'ArrowLeft' ? 45 : key === 'ArrowRight' ? -45 : 0
    treeOffset.y += key === 'ArrowUp' ? 45 : key === 'ArrowDown' ? -45 : 0
    return
  }

  const point = treePositions.value.get(current.id)
  if (!point) return
  const nodes = treeNodes.value.filter(node => matchingIds.value.has(node.person.id))
  const byDistance = (a: Point, b: Point) => Math.abs(a.x - point.x) - Math.abs(b.x - point.x)
  const vertical = key === 'ArrowUp' || key === 'ArrowDown'
  const before = key === 'ArrowLeft' || key === 'ArrowUp'
  const candidates = nodes.filter(node => vertical
    ? (before ? node.y < point.y : node.y > point.y)
    : node.y === point.y && (before ? node.x < point.x : node.x > point.x))
  const siblingIds = hasConnectionData.value ? visibleConnections.value.flatMap(link => {
    if (!isSibling(link)) return []
    if (link.fromPersonId === current.id) return [link.toPersonId]
    return link.toPersonId === current.id ? [link.fromPersonId] : []
  }) : current.siblingIds
  const relatedIds = vertical
    ? before ? current.parentIds : (childrenByParent.value.get(current.id) ?? []).map(child => child.id)
    : [...current.partnerIds, ...siblingIds, ...current.parentIds.flatMap(id => (childrenByParent.value.get(id) ?? []).map(child => child.id))]
  const related = candidates.filter(node => relatedIds.includes(node.person.id))
  const next = (related.length || vertical ? related : candidates)
    .sort((a, b) => Math.abs(a.y - point.y) - Math.abs(b.y - point.y) || byDistance(a, b))[0]
  if (next) {
    selectPerson(next.person)
    revealTreePerson(next.person)
    nextTick(() => focusTreePerson(next.person))
  } else if (!focusedId && matchingIds.value.has(current.id)) {
    focusTreePerson(current)
  }
}

function snapNode(id: string, desiredX: number) {
  const origin = layout.value.positions.get(id)
  if (!origin) return
  const row = treeNodes.value.filter(node => node.person.id !== id && node.y === origin.y)
  let nearestX: number | null = null
  for (let x = origin.x % treeMetrics.laneStep; x <= layout.value.width - 70; x += treeMetrics.laneStep) {
    if (x < 70 || row.some(node => Math.abs(node.x - x) < 106)) continue
    if (nearestX === null || Math.abs(x - desiredX) < Math.abs(nearestX - desiredX)) nearestX = x
  }
  if (nearestX !== null) nodeOffsets.set(id, nearestX - origin.x)
}

function pinchState() {
  const [first, second] = treePointers.values()
  if (!first || !second) return null
  return {
    midpoint: { x: (first.x + second.x) / 2, y: (first.y + second.y) / 2 },
    distance: Math.hypot(first.x - second.x, first.y - second.y),
  }
}

function startTreeGesture(event: PointerEvent) {
  if (event.button !== 0 || treePointers.size >= 2) return
  const point = treePoint(event)
  const viewport = treeViewport.value
  if (!point || !viewport) return
  const button = (event.target as Element).closest<HTMLButtonElement>('[data-person]:not(:disabled)')
  const personId = editingTree.value ? button?.dataset.person : undefined
  const origin = personId ? treePositions.value.get(personId) ?? treeOffset : treeOffset
  const captureTarget = button ?? viewport
  captureTarget.setPointerCapture(event.pointerId)
  treePointers.set(event.pointerId, point)

  lastPinch = pinchState()
  suppressNodeClick = !!lastPinch
  treeGesture = lastPinch ? null : { id: event.pointerId, personId, start: point, origin: { ...origin }, moved: false }
}

function moveTreeGesture(event: PointerEvent) {
  const point = treePoint(event)
  if (!point || !treePointers.has(event.pointerId)) return
  treePointers.set(event.pointerId, point)
  const pinch = pinchState()
  if (pinch && lastPinch?.distance) {
    zoomTree(pinch.distance / lastPinch.distance, lastPinch.midpoint)
    treeOffset.x += pinch.midpoint.x - lastPinch.midpoint.x
    treeOffset.y += pinch.midpoint.y - lastPinch.midpoint.y
    lastPinch = pinch
    return
  }

  if (treeGesture?.id !== event.pointerId) return
  const dx = point.x - treeGesture.start.x
  const dy = point.y - treeGesture.start.y
  if (!treeGesture.moved && Math.hypot(dx, dy) < 5) return
  treeGesture.moved = true
  suppressNodeClick = true
  fitActive = false
  if (treeGesture.personId) snapNode(treeGesture.personId, treeGesture.origin.x + dx / treeZoom.value)
  else Object.assign(treeOffset, { x: treeGesture.origin.x + dx, y: treeGesture.origin.y + dy })
}

function endTreeGesture(event: PointerEvent) {
  if (!treePointers.delete(event.pointerId)) return
  if (treeGesture?.id === event.pointerId) treeGesture = null
  lastPinch = null
}

function chooseNode(event: MouseEvent, person: ExplorerPerson) {
  const clicked = event.detail === 0 || !suppressNodeClick
  suppressNodeClick = false
  if (!clicked) return
  clearConnectionSelection()
  if (editingTree.value) openTreeRecord(person)
  else selectPerson(person)
}

watch(treeViewport, viewport => {
  treeObserver?.disconnect()
  treePointers.clear()
  treeGesture = null
  lastPinch = null
  if (!viewport) return
  treeObserver = new ResizeObserver(() => { if (fitActive) fitTree() })
  treeObserver.observe(viewport)
  fitTree()
}, { flush: 'post' })

watch(layout, () => {
  nodeOffsets.clear()
  if (fitActive) fitTree()
}, { flush: 'post' })

interface GlobeCoordinates { lat: number; lon: number }
interface GlobePin extends Point {
  id: string
  name: string
  count: number
  historical: boolean
  label: string
  originX: number
  originY: number
  displaced: boolean
  labelBelow: boolean
}

const radians = Math.PI / 180
const canvas = ref<HTMLCanvasElement | null>(null)
const dragging = ref(false)
const pins = shallowRef<GlobePin[]>([])
let globeDrag: { id: number; start: Point; camera: GlobeCoordinates } | null = null
let globeObserver: ResizeObserver | undefined
let animationFrame = 0
let texture: HTMLImageElement | undefined
let texturePixels: ImageData | null = null
let sphereSurface: HTMLCanvasElement | null = null

function resetCamera() {
  const coordinates = selectedPlace.value?.coordinates ?? mappedPlaces.value[0]?.coordinates
  Object.assign(camera, coordinates ?? { lat: 10, lon: 16 }, { zoom: 1 })
}

function zoomGlobe(delta: number) {
  camera.zoom = clamp(Number((camera.zoom + delta).toFixed(2)), 0.7, 1.55)
}

function beginGlobeDrag(event: PointerEvent) {
  if (event.button !== 0 || !canvas.value || globeDrag) return
  canvas.value.setPointerCapture(event.pointerId)
  globeDrag = { id: event.pointerId, start: { x: event.clientX, y: event.clientY }, camera: { ...camera } }
  dragging.value = true
}

function moveGlobeDrag(event: PointerEvent) {
  if (globeDrag?.id !== event.pointerId) return
  camera.lon = globeDrag.camera.lon - (event.clientX - globeDrag.start.x) * 0.43
  camera.lat = clamp(globeDrag.camera.lat + (event.clientY - globeDrag.start.y) * 0.36, -85, 85)
}

function endGlobeDrag(event: PointerEvent) {
  if (globeDrag?.id !== event.pointerId) return
  globeDrag = null
  dragging.value = false
}

function globeKeys(event: KeyboardEvent) {
  const direction = ({
    ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, 10], ArrowDown: [0, -10],
  } as Record<string, [number, number]>)[event.key]
  if (direction) {
    camera.lon += direction[0]
    camera.lat = clamp(camera.lat + direction[1], -85, 85)
  } else if (event.key === 'Home') resetCamera()
  else if (event.key === '+' || event.key === '=') zoomGlobe(0.15)
  else if (event.key === '-') zoomGlobe(-0.15)
  else return
  event.preventDefault()
}

function scheduleGlobe() {
  if (!canvas.value || animationFrame) return
  animationFrame = requestAnimationFrame(() => {
    animationFrame = 0
    drawGlobe()
  })
}

function project({ lon, lat }: GlobeCoordinates, centre: Point, radius: number) {
  const phi = lat * radians
  const phi0 = camera.lat * radians
  const delta = (lon - camera.lon) * radians
  return {
    x: centre.x + radius * Math.cos(phi) * Math.sin(delta),
    y: centre.y - radius * (Math.cos(phi0) * Math.sin(phi) - Math.sin(phi0) * Math.cos(phi) * Math.cos(delta)),
    z: Math.sin(phi0) * Math.sin(phi) + Math.cos(phi0) * Math.cos(phi) * Math.cos(delta),
  }
}

// Project the supplied equirectangular texture onto the visible hemisphere.
function paintSphere(ctx: CanvasRenderingContext2D, centre: Point, radius: number, map: ImageData) {
  const surface = sphereSurface ??= document.createElement('canvas')
  const size = Math.min(720, Math.ceil(2 * radius * 1.35))
  surface.width = surface.height = size
  const buffer = surface.getContext('2d')
  if (!buffer) return
  const output = buffer.createImageData(size, size)
  const phi = camera.lat * radians
  const lambda = camera.lon * radians
  const c0 = Math.cos(phi)
  const s0 = Math.sin(phi)
  const { width, height, data } = map
  for (let y = 0; y < size; y++) {
    const ny = 1 - (y + 0.5) * 2 / size
    const limit = Math.sqrt(Math.max(0, 1 - ny * ny))
    const left = Math.max(0, Math.floor((1 - limit) * size / 2))
    const right = Math.min(size, Math.ceil((1 + limit) * size / 2))
    for (let x = left; x < right; x++) {
      const nx = (x + 0.5) * 2 / size - 1
      const depth = 1 - nx * nx - ny * ny
      if (depth < 0) continue
      const nz = Math.sqrt(depth)
      const lat = Math.asin(clamp(ny * c0 + nz * s0, -1, 1))
      const lon = lambda + Math.atan2(nx, nz * c0 - ny * s0)
      const tx = ((Math.floor((lon / (2 * Math.PI) + 0.5) * width) % width) + width) % width
      const ty = clamp(Math.floor((0.5 - lat / Math.PI) * height), 0, height - 1)
      const source = (ty * width + tx) * 4
      const pixel = (y * size + x) * 4
      const light = 0.63 + 0.3 * nz - 0.12 * nx + 0.12 * ny
      const rim = Math.pow(1 - nz, 4)
      output.data[pixel] = data[source]! * light + 24 * rim
      output.data[pixel + 1] = data[source + 1]! * light + 16 * rim
      output.data[pixel + 2] = data[source + 2]! * light + 9 * rim
      output.data[pixel + 3] = Math.min(255, Math.round(depth * size * 190))
    }
  }
  buffer.putImageData(output, 0, 0)
  ctx.drawImage(surface, centre.x - radius, centre.y - radius, radius * 2, radius * 2)
}

function drawAtlasConnections(ctx: CanvasRenderingContext2D, centre: Point, radius: number) {
  const start = origin.value?.coordinates
  if (!start) return
  ctx.strokeStyle = 'rgba(247,205,121,.8)'
  ctx.lineWidth = 1.25
  ctx.setLineDash([3, 4])
  for (const { place, coordinates } of mappedPlaces.value) {
    if (place.id === origin.value?.id) continue
    const arc = geoInterpolate([start.lon, start.lat], [coordinates.lon, coordinates.lat])
    ctx.beginPath()
    let visible = false
    for (let i = 0; i <= 48; i++) {
      const [lon, lat] = arc(i / 48)
      const point = project({ lat, lon }, centre, radius)
      if (point.z > 0) {
        if (visible) ctx.lineTo(point.x, point.y)
        else ctx.moveTo(point.x, point.y)
      }
      visible = point.z > 0
    }
    ctx.stroke()
  }
  ctx.setLineDash([])
}

function pinPosition(point: Point, used: Point[], width: number, height: number) {
  for (const radius of [0, 28, 43, 59, 77]) {
    for (let i = 0; i < 16; i++) {
      const angle = i * Math.PI / 8
      const x = point.x + radius * Math.cos(angle)
      const y = point.y + radius * Math.sin(angle)
      if (x < 18 || y < 28 || x > width - 18 || y > height - 28) continue
      if (used.every(other => Math.hypot(x - other.x, y - other.y) >= 25)) return { x, y }
    }
  }
  return point
}

function drawGlobe() {
  const surface = canvas.value
  const stage = surface?.parentElement
  if (!surface || !stage || !texturePixels) return
  const { clientWidth: width, clientHeight: height } = stage
  if (width < 2 || height < 2) return
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  surface.width = Math.round(width * dpr)
  surface.height = Math.round(height * dpr)
  const ctx = surface.getContext('2d')
  if (!ctx) return

  ctx.scale(dpr, dpr)
  const centre = { x: width * 0.49, y: height * 0.515 }
  const radius = Math.min(width * 0.4, height * 0.39) * camera.zoom
  for (const [offset, alpha] of [[6, 0.2], [14, 0.1]] as const) {
    ctx.beginPath()
    ctx.arc(centre.x, centre.y, radius + offset, 0, Math.PI * 2)
    ctx.strokeStyle = 'rgba(215,178,143,' + alpha + ')'
    ctx.lineWidth = 0.8
    ctx.stroke()
  }
  for (let i = 0; i < 120; i++) {
    const angle = i * Math.PI / 60
    const inner = radius + 8
    const outer = radius + (i % 5 === 0 ? 14 : 10)
    ctx.beginPath()
    ctx.moveTo(centre.x + inner * Math.cos(angle), centre.y + inner * Math.sin(angle))
    ctx.lineTo(centre.x + outer * Math.cos(angle), centre.y + outer * Math.sin(angle))
    ctx.strokeStyle = i % 5 === 0 ? '#bb9471' : '#805c40'
    ctx.lineWidth = 0.75
    ctx.stroke()
  }
  paintSphere(ctx, centre, radius, texturePixels)
  if (view.value === 'atlas' && connections.value) drawAtlasConnections(ctx, centre, radius)

  const visible = mappedPlaces.value
    .map(place => ({ ...place, point: project(place.coordinates, centre, radius) }))
    .filter(({ point }) => point.z > 0.025 && point.x > 3 && point.x < width - 3 && point.y > 4 && point.y < height - 4)
    .sort((first, second) => Number(second.place.id === selectedPlaceId.value) - Number(first.place.id === selectedPlaceId.value) ||
      second.count - first.count)
  const used: Point[] = []
  pins.value = visible.map(({ place, count, historical, point }) => {
    const pin = pinPosition(point, used, width, height)
    used.push(pin)
    return {
      id: place.id, name: place.name, count, historical,
      label: (place.region ? placeLabel(place) : place.name) + ', ' + plural(count, 'family member') + (historical ? ', historical residence' : ''),
      x: 100 * pin.x / width, y: 100 * pin.y / height,
      originX: 100 * point.x / width, originY: 100 * point.y / height,
      displaced: Math.hypot(pin.x - point.x, pin.y - point.y) > 3,
      labelBelow: pin.y < 78,
    }
  })
}

watch(canvas, element => {
  globeObserver?.disconnect()
  globeDrag = null
  dragging.value = false
  pins.value = []
  if (!element?.parentElement) return
  globeObserver = new ResizeObserver(scheduleGlobe)
  globeObserver.observe(element.parentElement)
  scheduleGlobe()
}, { flush: 'post' })
watch([camera, mappedPlaces, connections, selectedPlaceId, view], scheduleGlobe, { flush: 'post' })

onMounted(() => {
  const image = new Image()
  texture = image
  image.onload = () => {
    const map = document.createElement('canvas')
    map.width = image.naturalWidth
    map.height = image.naturalHeight
    const ctx = map.getContext('2d', { willReadFrequently: true })
    if (!ctx) return
    ctx.drawImage(image, 0, 0)
    texturePixels = ctx.getImageData(0, 0, map.width, map.height)
    scheduleGlobe()
  }
  image.src = '/images/family-explorer/earth.webp'
})

onBeforeUnmount(() => {
  treeObserver?.disconnect()
  globeObserver?.disconnect()
  cancelAnimationFrame(animationFrame)
  if (texture) texture.onload = null
})
</script>

<style scoped>
.explorer-frame { container: family-explorer / inline-size; min-width: 0; }

.family-explorer {
  color-scheme:light;
  --brand:var(--portal-brand);
  --page:var(--portal-page);
  --inset:var(--portal-hover);
  --card:var(--portal-panel);
  --card-alt:var(--portal-hover);
  --hover:var(--portal-hover);
  --text:var(--portal-ink);
  --secondary:var(--portal-muted);
  --quiet:var(--portal-muted);
  --border:var(--portal-border);
  --strong-border:var(--portal-border-strong);
  --accent:var(--portal-accent);
  --deep:var(--portal-accent-hover);
  --soft:var(--portal-active);
  --paper:var(--page);
  --surface:var(--card);
  --ink:var(--text);
  --muted:var(--secondary);
  --rule:var(--border);
  --globe-text:#f4e2cd;
  --globe-control:#4e3120;
  --globe-border:#936d50;
  --globe-pin:#f1debf;
  --globe-history:#754727;
  --globe-selected:#f1be78;
  --serif:var(--font-display);
  --sans:MohlareExplorerSans,"Segoe UI",Arial,sans-serif;
  --mono:var(--font-mono, "JetBrains Mono", ui-monospace, monospace);
  --gutter:clamp(22px,3.4vw,64px);
  --max:1760px;
}

* {
  box-sizing:border-box;
}

.family-explorer {
  margin:0;
  background:var(--paper);
  color:var(--ink);
  font-family:var(--sans);
  font-size:16px;
  line-height:1.4;
}

button,input,select {
  font:inherit;
}

a,button,select,input {
  touch-action:manipulation;
}

button,a {
  color:inherit;
}

button,select {
  cursor:pointer;
}

button {
  background:transparent;
  border:0;
}

button:disabled {
  cursor:default;
}

.ico {
  display:inline-block;
  flex:none;
  vertical-align:middle;
}

h1,h2,p {
  margin:0;
}

button:focus-visible,a:focus-visible,select:focus-visible,input:focus-visible,canvas:focus-visible {
  outline:3px solid #b47d32;
  outline-offset:3px;
}

input:focus-visible {
  outline-offset:-2px;
}

button:hover:not(:disabled) {
  filter:brightness(.95);
}

button:disabled {
  opacity:.45;
}

.sr,.skip:not(:focus) {
  position:absolute;
  clip-path:inset(50%);
  width:1px;
  height:1px;
  overflow:hidden;
  white-space:nowrap;
}

.skip:focus {
  position:fixed;
  z-index:100;
  left:12px;
  top:10px;
  padding:10px;
  background:white;
}

main:focus {
  outline:none;
}

.mast {
  background:var(--brand);
  color:#f2f2e5;
  border-bottom:1px solid var(--border);
}

.mast-inner,.foot-inner,.explorer-content {
  max-width:var(--max);
  margin:auto;
  padding-left:var(--gutter);
  padding-right:var(--gutter);
}

.mast-inner {
  height:66px;
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:24px;
}

.brand {
  display:flex;
  align-items:center;
  gap:10px;
  text-decoration:none;
  white-space:nowrap;
}

.brand>svg {
  width:39px;
  height:39px;
  color:#d3bb80;
}

.brand>span {
  font-family:var(--serif);
  font-size:25px;
  letter-spacing:-.7px;
}

.main-nav {
  align-self:stretch;
  display:flex;
  gap:10px;
  align-items:center;
}

.main-nav button {
  display:flex;
  align-items:center;
  justify-content:center;
  gap:9px;
  padding:9px 15px;
  text-decoration:none;
  font-size:13px;
  font-weight:530;
  border:1px solid transparent;
  color:var(--muted);
  border-radius:5px;
}

.main-nav button[aria-current] {
  color:#fcf9e8;
  background:var(--soft);
  border-color:#ffffff24;
}

.main-nav button:hover {
  background:#ffffff0e;
}

.archive-name {
  display:flex;
  align-items:center;
  gap:10px;
  font-size:13px;
  color:var(--muted);
}

.seal {
  width:29px;
  height:29px;
  display:grid;
  place-items:center;
  border-radius:50%;
  border:1px solid var(--strong-border);
  color:#ddce98;
  font:italic 16px var(--serif);
}

.hero {
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:30px;
  padding:36px 0 29px;
}

.eyebrow {
  display:flex;
  align-items:center;
  gap:7px;
  font:650 10px/1.35 var(--sans);
  letter-spacing:1.75px;
  text-transform:uppercase;
  color:var(--portal-muted);
}

.lead {
  font-size:10.5px;
  letter-spacing:2.15px;
}

.lead:before {
  content:"";
  height:1px;
  width:24px;
  background:#a08046;
}

.hero h1 {
  font:normal clamp(42px,4.05vw,66px)/1.08 var(--serif);
  letter-spacing:-2.5px;
  margin:9px 0 6px;
}

.hero h1>span {
  color:#96773e;
}

.hero p {
  color:var(--muted);
  font-size:15px;
}

.stats {
  display:flex;
  padding:17px 4px;
  background:#fbfbf5;
  border:1px solid var(--rule);
  border-radius:8px;
}

.stat {
  padding:0 clamp(13px,1.65vw,30px);
  border-left:1px solid var(--rule);
}

.stat:first-child {
  border:0;
}

.stat>div {
  display:flex;
  align-items:center;
  gap:9px;
}

.stat .ico {
  color:var(--muted);
}

.stat strong {
  font:normal 33px/1 var(--serif);
  letter-spacing:-1.5px;
}

.stat>span {
  font-size:12px;
  color:var(--muted);
  display:block;
  margin-top:6px;
}

.toolbar {
  display:flex;
  justify-content:space-between;
  gap:14px;
  align-items:center;
  border-top:1px solid var(--rule);
  padding-top:20px;
}

.segmented {
  display:inline-flex;
  padding:3px;
  border-radius:6px;
  background:var(--inset);
  border:1px solid var(--border);
  gap:2px;
}

.segmented button {
  display:flex;
  align-items:center;
  justify-content:center;
  gap:7px;
  padding:8px 13px;
  font-size:13px;
  border-radius:4px;
  color:var(--muted);
  border:1px solid transparent;
  white-space:nowrap;
}

.segmented button[aria-pressed=true] {
  background:white;
  color:var(--brand);
  border-color:var(--border);
  box-shadow:0 1px 3px #38271715;
  font-weight:650;
}

.filter-row {
  display:flex;
  align-items:center;
  gap:8px;
}

.searchbox,.select-wrap {
  height:38px;
  border:1px solid var(--border);
  background:var(--surface);
  border-radius:5px;
  display:inline-flex;
  align-items:center;
  color:var(--ink);
  position:relative;
}

.searchbox {
  gap:7px;
  padding-left:11px;
  color:var(--muted);
}

.searchbox input {
  min-width:0;
  width:100%;
  height:100%;
  padding:0 10px 0 0;
  font-size:13px;
  border:0;
  background:transparent;
  color:inherit;
}

.searchbox input::placeholder {
  color:var(--quiet);
}

.filter-row .searchbox {
  width:clamp(145px,14vw,230px);
}

.select-wrap select {
  appearance:none;
  background:transparent;
  color:inherit;
  border:0;
  border-radius:5px;
  padding:0 33px 0 12px;
  height:100%;
  width:100%;
  font-size:13px;
}

.select-wrap>.ico {
  pointer-events:none;
  position:absolute;
  right:11px;
}

.icon-btn {
  width:34px;
  height:34px;
  border:1px solid var(--rule);
  border-radius:5px;
  background:var(--surface);
  display:inline-grid;
  place-items:center;
}

.filter-row>.icon-btn {
  width:38px;
  height:38px;
}

.context-line {
  display:flex;
  justify-content:space-between;
  align-items:center;
  gap:12px;
  padding:13px 1px 14px;
  font-size:12px;
  color:var(--muted);
}

.context-line b {
  font-weight:650;
  color:var(--ink);
}

.context-line i {
  font-style:normal;
  padding:0 6px;
  color:var(--quiet);
}

.sync {
  display:inline-flex;
  align-items:center;
  gap:6px;
  color:var(--deep);
}

.linked-grid {
  display:grid;
  grid-template-columns:minmax(0,1.49fr) minmax(0,1fr);
  gap:16px;
  align-items:stretch;
}

.linked-grid.solo {
  grid-template-columns:1fr;
}

.panel {
  background:var(--surface);
  border:1px solid var(--rule);
  border-radius:9px;
  overflow:hidden;
  box-shadow:0 2px 4px #36271908;
  min-width:0;
  display:flex;
  flex-direction:column;
}

.panel-top {
  padding:20px 21px 12px;
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:12px;
}

.panel h2,.atlas-index h2,.register-list h2 {
  font:normal 28px/1.15 var(--serif);
  letter-spacing:-.9px;
  margin-top:3px;
}

.zoom-tools {
  display:flex;
  align-items:center;
  height:31px;
  border:1px solid var(--border);
  border-radius:5px;
  overflow:hidden;
  background:#fafbf4;
}

.zoom-tools button {
  height:100%;
  min-width:29px;
  padding:0 8px;
  border:0;
  border-left:1px solid var(--border);
  border-radius:0;
  font-size:12px;
  font-weight:550;
}

.zoom-tools button:first-child {
  border:0;
}

.tree-legend {
  display:flex;
  align-items:center;
  gap:18px;
  padding:0 21px 13px;
}

.b-Founders {
  --bc:#9c783d;
  --tint:#efe6cd;
}

.b-Kgosi {
  --bc:#8f5a3b;
  --tint:#f4e4d6;
}

.b-Mpho {
  --bc:#527888;
  --tint:#e0ebef;
}

.b-Joseph {
  --bc:#9b6863;
  --tint:#f0e2dc;
}

.branch-tag {
  display:inline-flex;
  gap:6px;
  align-items:center;
  font-size:12px;
  color:var(--muted);
  white-space:nowrap;
}

.branch-tag i {
  width:7px;
  height:7px;
  border-radius:50%;
  background:var(--bc);
  display:inline-block;
}

.lineage {
  padding:14px 20px 15px;
}

.lineage .eyebrow {
  font-size:9px;
}

.crumbs {
  display:flex;
  align-items:center;
  gap:4px;
  margin-top:6px;
  min-height:22px;
  color:var(--muted);
}

.crumbs button {
  font-size:13px;
  padding:2px 4px;
  border-radius:3px;
}

.crumbs button:first-child {
  padding-left:0;
}

.crumbs .last {
  color:var(--brand);
  font-weight:650;
}

.map-panel .panel-top {
  padding-bottom:15px;
}

.map-panel .select-wrap {
  height:32px;
}

.globe-stage {
  isolation:isolate;
  position:relative;
  overflow:hidden;
  color:var(--globe-text);
  background:radial-gradient(ellipse at 50% 44%,#64432e 0,#462d20 45%,#352318 76%,#2a1c14 100%);
}

.map-panel .globe-stage {
  flex:1;
  min-height:339px;
  margin:0 14px;
  border-radius:6px;
}

.globe-stage:before {
  content:"";
  position:absolute;
  inset:0;
  pointer-events:none;
  opacity:.4;
  background-image:radial-gradient(#a984645e .55px,transparent .9px);
  background-size:15px 15px;
}

.globe-stage:after {
  content:"";
  pointer-events:none;
  position:absolute;
  inset:9px;
  border:1px solid #f1debf20;
  border-radius:2px;
  z-index:-1;
}

.earth-canvas,.markers,.leaders {
  position:absolute;
  inset:0;
  width:100%;
  height:100%;
}

.earth-canvas {
  display:block;
  cursor:grab;
  touch-action:none;
}

.earth-canvas.dragging {
  cursor:grabbing;
}

.markers,.leaders {
  pointer-events:none;
}

.leaders line {
  stroke:var(--globe-pin);
  stroke-width:.9;
  opacity:.9;
}

.map-corner,.rotate-hint,.in-view,.north {
  position:absolute;
  pointer-events:none;
}

.map-corner {
  top:15px;
  left:16px;
  display:flex;
  align-items:center;
  gap:7px;
  text-transform:uppercase;
  letter-spacing:1.6px;
  font-size:9px;
  font-weight:650;
  color:var(--globe-text);
}

.north {
  right:17px;
  top:17px;
  display:flex;
  align-items:center;
  flex-direction:column;
  font:10px/1.2 var(--mono);
  color:var(--globe-text);
}

.north svg {
  width:12px;
  height:18px;
  margin-top:2px;
}

.globe-tools {
  position:absolute;
  display:flex;
  flex-direction:column;
  gap:5px;
  bottom:43px;
  right:12px;
}

.globe-tools button {
  background:var(--globe-control);
  color:var(--globe-text);
  border-color:var(--globe-border);
  width:27px;
  height:27px;
  border-radius:4px;
}

.globe-tools button .ico {
  width:14px;
  height:14px;
}

.rotate-hint {
  display:flex;
  align-items:center;
  gap:6px;
  left:15px;
  bottom:13px;
  font-size:10px;
}

.in-view {
  right:15px;
  bottom:13px;
  font:10px var(--mono);
  color:var(--globe-text);
}

.map-pin {
  position:absolute;
  pointer-events:auto;
  transform:translate(-50%,-50%);
  background:var(--globe-pin);
  color:#382417;
  border:1px solid #fff8;
  border-radius:50%;
  width:22px;
  height:22px;
  font:600 11px/1 var(--sans);
  display:grid;
  place-items:center;
  box-shadow:0 1px 4px #2b1a105e;
  padding:0;
}

.map-pin.historical {
  background:var(--globe-history);
  color:#f3e9c7;
  border:1px dashed #e1cca1;
}

.map-pin.chosen {
  z-index:2;
  background:var(--globe-selected);
  color:#302b1d;
  border:2px solid #fff2b7;
  box-shadow:0 0 0 4px #d6b66549,0 1px 4px #2b1a1088;
}

.pin-label {
  position:absolute;
  bottom:calc(100% + 6px);
  background:var(--globe-control);
  color:var(--globe-text);
  border:1px solid #baa168;
  padding:5px 9px;
  white-space:nowrap;
  border-radius:3px;
  font:600 11px/1.05 var(--sans);
}

.pin-label.below {
  top:calc(100% + 6px);
  bottom:auto;
}

.place-card {
  display:flex;
  align-items:center;
  gap:10px;
  padding:15px 18px 16px;
  min-height:66px;
}

.place-icon {
  width:34px;
  height:34px;
  border-radius:6px;
  display:grid;
  place-items:center;
  background:var(--soft);
  color:var(--brand);
}

.place-card strong {
  display:block;
  font-size:14px;
  font-weight:650;
}

.place-card strong small {
  font-size:12px;
  font-weight:450;
  color:var(--muted);
}

.place-card>div>span {
  display:block;
  margin-top:2px;
  font:10.5px var(--mono);
  color:var(--muted);
}

.place-count {
  display:inline-flex;
  align-items:center;
  gap:5px;
  margin-left:auto;
  font-size:12px;
  white-space:nowrap;
  color:var(--brand);
}

.profile-ribbon {
  margin:14px 0 0;
  padding:13px 17px;
  border:1px solid var(--rule);
  border-radius:7px;
  background:var(--inset);
  display:flex;
  align-items:center;
  gap:15px;
}

.round-avatar,.mini-avatar {
  background:var(--tint);
  color:var(--bc);
  border:1px solid color-mix(in srgb,var(--bc) 28%,transparent);
  flex:none;
  display:grid;
  place-items:center;
  border-radius:50%;
  font:600 11px var(--sans);
}

.round-avatar {
  width:37px;
  height:37px;
  background:var(--soft);
  border-color:var(--border);
  color:var(--brand);
  font:16px var(--serif);
}

.selected-name .eyebrow {
  font-size:9px;
  letter-spacing:1.35px;
}

.selected-name strong {
  font:normal 20px var(--serif);
  letter-spacing:-.5px;
}

.ribbon-fact {
  display:flex;
  align-items:center;
  gap:6px;
  padding-left:16px;
  border-left:1px solid var(--border);
  color:var(--muted);
  font-size:12px;
}

.text-button,.solid,.atlas-detail-btn {
  display:inline-flex;
  align-items:center;
  justify-content:center;
  gap:8px;
  min-height:33px;
  border-radius:4px;
  font-size:12.5px;
  font-weight:580;
}

.text-button {
  border:1px solid var(--border);
  margin-left:auto;
  padding:6px 12px;
  background:var(--card);
}

.solid {
  background:var(--brand);
  color:white;
  padding:9px 15px;
}

.foot-inner {
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:12px;
  color:var(--muted);
  font-size:10px;
  margin-top:18px;
  margin-bottom:15px;
}

.foot-inner>span:first-child {
  display:flex;
  align-items:center;
  gap:5px;
}

.foot-inner svg {
  width:16px;
  height:16px;
}

.empty {
  padding:48px;
  border:1px solid var(--rule);
  border-radius:8px;
  background:var(--surface);
  text-align:center;
}

.empty p {
  margin:8px 0 18px;
}

.muted-text {
  color:var(--muted);
  font-size:13px;
}

.solo .tree-surface {
  min-height:440px;
}

.solo .map-panel .globe-stage {
  min-height:460px;
}

/* Family atlas */
.family-explorer[data-view=atlas] .hero {
  padding-block:36px 27px;
}

.atlas-totals {
  display:flex;
  align-items:center;
  gap:32px;
  padding:6px 5px;
}

.atlas-totals>div {
  display:flex;
  flex-direction:column;
}

.atlas-totals>div+div {
  border-left:1px solid var(--border);
  padding-left:34px;
}

.atlas-totals b {
  font:650 26px/1 var(--display);
  color:var(--brand);
}

.atlas-totals span {
  font-size:12px;
  color:var(--secondary);
  margin-top:4px;
}

.atlas-grid {
  display:grid;
  grid-template-columns:minmax(188px,.88fr) minmax(370px,2.3fr) minmax(222px,1fr);
  border:1px solid var(--border);
  background:var(--card);
  border-radius:var(--round-lg);
  overflow:hidden;
  min-height:545px;
}

.atlas-index {
  padding:22px 17px 12px;
  border-right:1px solid var(--border);
}

.atlas-index h2 {
  font-size:25px;
  margin:6px 0 18px;
}

.atlas-index .searchbox,.atlas-index .select-wrap {
  display:flex;
  width:100%;
  border-color:var(--strong-border);
  background:var(--card);
  color:var(--text);
}

.atlas-index .searchbox input::placeholder {
  color:var(--quiet);
}

.atlas-index .select-wrap {
  margin-top:7px;
}

.atlas-index select option {
  background:var(--card);
}

.loc-rows {
  margin-top:17px;
  max-height:404px;
  overflow:auto;
  scrollbar-width:thin;
  scrollbar-color:var(--strong-border) transparent;
  padding-right:4px;
}

.loc-row {
  display:flex;
  align-items:center;
  width:100%;
  text-align:left;
  padding:9px 9px;
  gap:9px;
  border:1px solid transparent;
  border-bottom-color:var(--border);
  color:var(--text);
}

.loc-code {
  flex-shrink:0;
  width:28px;
  height:28px;
  display:grid;
  place-items:center;
  border:1px solid var(--border);
  border-radius:50%;
  font:9.5px var(--mono);
  color:var(--secondary);
}

.loc-row strong,.loc-row small,.person-row strong,.person-row small,.gen-select strong,.gen-select small {
  display:block;
}

.loc-row strong {
  font-size:13px;
  font-weight:580;
}

.loc-row small,.person-row small {
  font-size:11px;
  color:var(--secondary);
  margin-top:2px;
}

.loc-row b {
  font:12px var(--mono);
  margin-left:auto;
  color:var(--secondary);
}

.loc-row[aria-pressed=true] {
  border:1px solid var(--strong-border);
  border-radius:5px;
  background:var(--soft);
}

.loc-row[aria-pressed=true] .loc-code {
  color:var(--deep);
  border-color:var(--strong-border);
}

.atlas-map {
  min-width:0;
  display:flex;
  flex-direction:column;
}

.atlas-map .globe-stage {
  flex:1;
  min-height:450px;
  border-bottom:1px solid var(--border);
}

.atlas-map .globe-stage:after {
  inset:14px;
  border-color:#f1debf26;
}

.atlas-map .map-corner {
  top:24px;
  left:26px;
}

.atlas-map .north {
  right:27px;
  top:25px;
}

.atlas-map .globe-tools {
  right:22px;
  bottom:56px;
}

.atlas-map .rotate-hint {
  left:25px;
  bottom:21px;
}

.atlas-map .in-view {
  right:25px;
  bottom:21px;
}

.atlas-map-foot {
  display:flex;
  justify-content:space-between;
  align-items:center;
  padding:13px 20px;
  background:var(--inset);
}

.atlas-map-foot>span {
  font-size:12px;
  color:var(--secondary);
  display:flex;
  gap:8px;
  align-items:center;
}

.atlas-map-foot>span .ico {
  color:var(--brand);
}

.toggle {
  background:var(--strong-border);
  width:34px;
  height:20px;
  padding:3px;
  border-radius:12px;
  border:1px solid var(--strong-border);
}

.toggle i {
  display:block;
  width:12px;
  height:12px;
  border-radius:50%;
  background:var(--card);
  transition:transform .15s;
}

.toggle[aria-pressed=true] {
  background:var(--accent);
}

.toggle[aria-pressed=true] i {
  transform:translateX(12px);
  background:var(--card);
}

.atlas-detail {
  display:flex;
  flex-direction:column;
  padding:25px 22px 18px;
  background:var(--card);
  border-left:1px solid var(--border);
  min-width:0;
}

.atlas-detail h2 {
  font:normal clamp(32px,3.15vw,54px)/1.05 var(--serif);
  letter-spacing:-1.65px;
  margin:23px 0 3px;
  overflow-wrap:break-word;
}

.atlas-detail>p {
  color:var(--muted);
  font-size:15px;
}

.coord {
  font:11px var(--mono);
  color:var(--muted);
  margin-top:12px;
}

.record-summary {
  display:flex;
  align-items:baseline;
  gap:9px;
  padding:17px 0 18px;
  margin:21px 0 22px;
  border-block:1px solid var(--border);
}

.record-summary strong {
  font:normal 36px var(--serif);
  color:var(--brand);
}

.record-summary span {
  color:var(--muted);
  font-size:13px;
}

.person-row {
  display:flex;
  align-items:center;
  text-align:left;
  gap:9px;
  color:var(--text);
  width:100%;
  border-bottom:1px solid var(--soft);
  padding:12px 0;
}

.person-row>svg {
  margin-left:auto;
  color:var(--muted);
}

.person-row strong {
  font-size:12.5px;
  font-weight:550;
}

.mini-avatar {
  width:29px;
  height:29px;
  font-size:10px;
}

.person-row .mini-avatar {
  background:var(--soft);
  color:var(--brand);
  border-color:var(--border);
}

.list-title {
  font-size:9px;
}

.place-people {
  max-height:245px;
  overflow:auto;
}

.atlas-detail-btn {
  border:1px solid var(--border);
  color:var(--deep);
  margin-top:auto;
  padding:8px 10px;
  background:transparent;
}

.atlas-detail .place-people+.atlas-detail-btn {
  margin-top:auto;
}

.family-explorer[data-view=atlas] .foot-inner {
  color:var(--quiet);
}

/* Generation register */
.family-explorer[data-view=register] .hero {
  padding:40px 0 32px;
  border-bottom:1px solid var(--border);
}


.date-range {
  text-align:right;
  flex:none;
}

.date-range .eyebrow {
  justify-content:flex-end;
}

.date-range strong {
  display:block;
  font:normal clamp(30px,2.95vw,51px)/1.1 var(--serif);
  letter-spacing:-1.4px;
  margin-top:8px;
}

.date-range i {
  font-style:normal;
  color:#a58368;
}

.register-grid {
  display:grid;
  grid-template-columns:minmax(170px,.83fr) minmax(415px,2.4fr) minmax(230px,1.06fr);
  gap:0;
  margin-top:22px;
  min-height:521px;
}

.register-index {
  padding:14px 19px 0 0;
  border-right:1px solid var(--rule);
}

.register-index>.eyebrow {
  margin-bottom:18px;
}

.gen-select {
  width:100%;
  padding:13px 9px 13px 4px;
  text-align:left;
  display:flex;
  align-items:center;
  gap:9px;
  border-bottom:1px solid var(--rule);
  color:var(--muted);
}

.gen-select[aria-pressed=true] {
  background:var(--soft);
  color:var(--deep);
  border-radius:3px;
  box-shadow:inset 3px 0 var(--accent);
}

.gen-roman {
  width:31px;
  text-align:center;
  font:italic 22px var(--serif);
  color:var(--deep);
}

.gen-select strong {
  font-size:12.5px;
  font-weight:620;
}

.gen-select small {
  font:10px var(--mono);
  margin-top:4px;
  color:var(--muted);
}

.gen-select b {
  font:11px var(--mono);
  margin-left:auto;
}

.register-list {
  min-width:0;
  padding:10px 22px;
}

.register-list-head {
  display:flex;
  align-items:center;
  justify-content:space-between;
  margin-bottom:18px;
}

.register-list h2 {
  font-size:33px;
}

.outline-pill {
  display:inline-flex;
  padding:4px 9px;
  font-size:11px;
  color:var(--muted);
  border:1px solid var(--border);
  border-radius:20px;
}

.register-list .searchbox {
  width:min(100%,310px);
  border-color:var(--rule);
  background:var(--card);
  color:var(--muted);
}

.table-scroll {
  overflow:auto;
}

table {
  border-collapse:collapse;
  width:100%;
  margin-top:18px;
  font-size:12.5px;
  text-align:left;
  white-space:nowrap;
}

th {
  font:600 10px/1 var(--sans);
  letter-spacing:1.1px;
  text-transform:uppercase;
  color:var(--muted);
  padding:11px 7px;
  border-block:1px solid var(--strong-border);
}

td {
  padding:9px 7px;
  border-bottom:1px solid var(--border);
}

td:first-child {
  padding-left:4px;
}

td button {
  display:flex;
  align-items:center;
  gap:9px;
  text-align:left;
  padding:0;
  font-size:12.5px;
}

td button b {
  font-weight:590;
}

td:nth-child(2) {
  font:12px var(--mono);
  color:var(--muted);
}

td:nth-child(4) {
  font-size:12px;
  color:var(--muted);
}

tr.chosen {
  background:var(--soft);
}

tr.chosen td:first-child {
  box-shadow:inset 2px 0 var(--accent);
  padding-left:6px;
}

.family-explorer[data-view=register] .branch-tag {
  color:var(--muted);
}

.register-card {
  border:1px solid var(--border);
  border-radius:var(--round-lg);
  background:var(--card-alt);
  color:var(--ink);
  display:flex;
  flex-direction:column;
  overflow:hidden;
  margin-left:5px;
}

.register-card>.eyebrow {
  padding:20px 22px 0;
  color:var(--quiet);
}

.wheel {
  width:100%;
  height:224px;
  display:block;
  padding:0 5px;
  margin-bottom:1px;
}

.wheel .orbit {
  fill:none;
  stroke:var(--strong-border);
  stroke-opacity:.32;
  stroke-width:.6;
  stroke-dasharray:1.4 3;
}

.wheel path {
  stroke:var(--partners);
  stroke-width:1;
  fill:none;
  opacity:.65;
}

.wheel path.hot {
  stroke:var(--accent);
  stroke-width:2;
  opacity:1;
}

.wheel-node {
  stroke:var(--strong-border);
  fill:var(--partners);
  stroke-width:1;
}

.wheel-node.hot {
  fill:var(--soft);
  stroke:var(--accent);
  stroke-width:1.6;
}

.register-bio {
  margin:0 22px auto;
  border-top:1px solid var(--border);
  padding:19px 0 20px;
}

.register-bio .eyebrow {
  color:var(--quiet);
}

.register-bio h2 {
  font:normal clamp(30px,2.8vw,48px)/.99 var(--serif);
  letter-spacing:-1.35px;
  margin:10px 0 16px;
}

.register-bio h2 em {
  font-weight:400;
  color:var(--brand);
}

.reg-facts {
  display:flex;
  flex-wrap:wrap;
  gap:10px;
  font-size:12px;
  color:var(--muted);
}

.reg-facts>span {
  display:flex;
  align-items:center;
  gap:5px;
}

.register-bio button {
  border:1px solid var(--strong-border);
  border-radius:4px;
  color:var(--deep);
  display:flex;
  align-items:center;
  gap:7px;
  font-size:12px;
  padding:7px 12px;
  margin-top:19px;
}

.register-empty p {
  padding:20px;
  color:var(--muted);
}

.dialog-fields {
  border-block:1px solid var(--portal-border);
  margin:20px 0;
}

.dialog-row {
  display:flex;
  justify-content:space-between;
  align-items:baseline;
  gap:15px;
  padding:9px 0;
  font-size:13px;
}

.dialog-row span {
  color:var(--portal-muted);
  flex:none;
}

.dialog-row b {
  font-weight:530;
  text-align:right;
}

.inline {
  text-decoration:underline;
  font-size:13px;
  padding:0;
}

.dialog-members {
  margin-top:18px;
}

.dialog-members button {
  display:flex;
  align-items:center;
  gap:11px;
  padding:11px 0;
  border-top:1px solid var(--portal-border);
  width:100%;
  font-size:14px;
}

.dialog-members button>svg {
  margin-left:auto;
}

@container family-explorer (min-width:1550px) {
  .tree-surface {
    min-height:390px;
  }
  .hero {
    padding-block:43px 34px;
  }
  .panel-top {
    padding-top:24px;
  }
  .linked-grid {
    gap:20px;
  }
  .profile-ribbon {
    margin-top:18px;
  }
  .atlas-grid {
    min-height:630px;
  }
  .loc-rows {
    max-height:460px;
  }
  .register-grid {
    min-height:590px;
  }
  .wheel {
    height:257px;
  }
  td {
    padding-block:12px;
  }
}

@container family-explorer (max-width:1150px) {
  .family-explorer {
    --gutter:24px;
  }
  .mast-inner {
    gap:12px;
  }
  .archive-name {
    font-size:0;
    gap:0;
  }
  .main-nav {
    gap:3px;
  }
  .main-nav button {
    padding-inline:11px;
  }
  .hero {
    padding:27px 0 23px;
  }
  .hero h1 {
    font-size:46px;
  }
  .stats {
    padding-block:12px;
  }
  .stat {
    padding-inline:13px;
  }
  .stat strong {
    font-size:29px;
  }
  .stat>span {
    font-size:11px;
  }
  .toolbar {
    gap:8px;
  }
  .segmented button {
    padding:7px 9px;
    font-size:12px;
  }
  .filter-row {
    gap:5px;
  }
  .filter-row .searchbox {
    width:145px;
  }
  .linked-grid {
    grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);
    gap:10px;
  }
  .tree-surface {
    min-width:560px;
  }
  .tree-legend {
    gap:12px;
  }
  .branch-tag {
    font-size:11px;
  }
  .panel-top {
    padding:16px 15px 10px;
  }
  .place-card {
    padding-inline:12px;
  }
  .place-card strong small {
    display:none;
  }
  .register-list {
    padding-inline:14px;
  }
  .register-grid {
    grid-template-columns:160px minmax(345px,1fr) 230px;
  }
  .register-index {
    padding-right:12px;
  }
  .register-card {
    margin-left:0;
  }
  .gen-select {
    gap:4px;
  }
  .atlas-grid {
    grid-template-columns:190px minmax(300px,1fr) 220px;
  }
  .atlas-detail {
    padding-inline:17px;
  }
}

@container family-explorer (max-width:900px) {
  .family-explorer {
    --gutter:18px;
  }
  .mast-inner {
    height:auto;
    min-height:60px;
    flex-wrap:wrap;
    gap:4px;
    padding-block:8px;
  }
  .main-nav button {
    font-size:11px;
    padding:7px 9px;
  }
  .brand>span {
    font-size:22px;
  }
  .brand>svg {
    width:31px;
    height:31px;
  }
  .archive-name {
    display:none;
  }
  .hero {
    align-items:flex-start;
  }
  .hero h1 {
    font-size:40px;
  }
  .hero p {
    font-size:13px;
  }
  .stats {
    padding-block:9px;
  }
  .stat {
    padding-inline:9px;
  }
  .stat .ico {
    display:none;
  }
  .toolbar {
    align-items:flex-start;
    flex-direction:column;
  }
  .linked-grid {
    grid-template-columns:1fr;
  }
  .tree-surface {
    min-height:350px;
  }
  .map-panel .globe-stage {
    min-height:380px;
  }
  .atlas-grid {
    grid-template-columns:185px minmax(0,1fr);
  }
  .atlas-detail {
    grid-column:1/-1;
    border-left:0;
    border-top:1px solid var(--rule);
  }
  .atlas-detail-btn {
    align-self:start;
    margin-top:15px!important;
  }
  .atlas-detail h2 {
    margin-top:12px;
  }
  .record-summary {
    margin-block:12px;
    padding-block:9px;
  }
  .register-grid {
    grid-template-columns:145px minmax(0,1fr);
  }
  .register-card {
    grid-column:1/-1;
    display:grid;
    grid-template-columns:1fr 1fr;
    margin-top:20px;
    position:relative;
  }
  .register-card>.eyebrow {
    grid-column:1/-1;
  }
  .register-bio {
    border-top:0;
    margin-top:12px;
  }
  .wheel {
    height:190px;
  }
  .ribbon-fact {
    padding-left:10px;
  }
  .gen-row b,.gen-row small {
    font-size:10px;
  }
}

@container family-explorer (max-width:640px) {
  .family-explorer {
    --gutter:12px;
  }
  .mast-inner {
    justify-content:center;
    row-gap:4px;
  }
  .brand {
    width:100%;
    justify-content:center;
  }
  .main-nav button {
    padding:7px 5px;
    font-size:10.5px;
    gap:4px;
  }
  .main-nav .ico {
    width:13px;
  }
  .hero {
    flex-direction:column;
    gap:18px;
  }
  .hero h1 {
    font-size:42px;
  }
  .stats {
    width:100%;
    justify-content:space-around;
  }
  .stat {
    flex:1;
    padding-inline:10px;
  }
  .stat strong {
    font-size:25px;
  }
  .stat>span {
    font-size:10px;
  }
  .toolbar {
    padding-top:12px;
  }
  .segmented {
    align-self:stretch;
  }
  .segmented button {
    flex:1;
  }
  .filter-row {
    width:100%;
    flex-wrap:wrap;
  }
  .filter-row .searchbox {
    width:100%;
  }
  .filter-row .select-wrap {
    flex:1;
  }
  .context-line {
    align-items:flex-start;
    flex-direction:column;
    gap:3px;
  }
  .tree-surface {
    min-width:630px;
  }
  .tree-legend {
    padding-left:14px;
  }
  .map-panel .globe-stage {
    min-height:330px;
  }
  .profile-ribbon {
    flex-wrap:wrap;
    gap:9px;
  }
  .ribbon-fact {
    display:none;
  }
  .text-button {
    font-size:11px;
  }
  .selected-name strong {
    font-size:16px;
  }
  .atlas-totals {
    padding:0;
    gap:22px;
  }
  .atlas-totals>div {
    flex-direction:row;
    align-items:baseline;
    gap:6px;
  }
  .atlas-totals b {
    font-size:27px;
  }
  .atlas-totals>div+div {
    padding-left:20px;
  }
  .atlas-grid {
    display:flex;
    flex-direction:column;
  }
  .atlas-index {
    border-right:0;
  }
  .loc-rows {
    max-height:163px;
  }
  .atlas-map .globe-stage {
    min-height:375px;
  }
  .atlas-detail {
    padding:20px;
  }
  .register-grid {
    display:flex;
    flex-direction:column;
  }
  .register-index {
    border:0;
    padding:0;
  }
  .register-index>.eyebrow {
    margin-bottom:8px;
  }
  .gen-select {
    display:inline-flex;
    width:20%;
    justify-content:center;
    padding:8px 0;
  }
  .gen-select>span:nth-child(2),.gen-select>b {
    display:none;
  }
  .gen-select[aria-pressed=true] {
    box-shadow:inset 0 -2px var(--accent);
  }
  .register-list {
    padding:17px 0;
  }
  .register-card {
    display:flex;
  }
  .date-range {
    text-align:left;
  }
  .date-range .eyebrow {
    justify-content:flex-start;
  }
  .date-range strong {
    font-size:26px;
  }
  .register-bio {
    border-top:1px solid var(--border);
  }
  .foot-inner {
    font-size:9px;
  }
  .place-card strong small {
    display:inline;
  }
}

@media(prefers-reduced-motion:reduce) {
  * {
    scroll-behavior:auto!important;
    transition:none!important;
  }
}

.tree-surface[style] {
  min-height:calc(var(--base-tree-height,340px) * var(--tree-zoom,1));
}

@container family-explorer (min-width:1550px) {
  .tree-surface {
    --base-tree-height:390px;
  }
}

.solo .tree-surface {
  --base-tree-height:440px;
}


/* Keep page controls inside the host component, including when mounted in a form. */
.brand { padding: 0; }
.family-explorer { display: flow-root; min-height: 100%; }

/* Family iD design system, section 6.1. The host may supply the named display fonts. */
.family-explorer[data-theme] {
  --shadow: 0 1px 2px rgba(16,24,40,.05), 0 1px 3px rgba(16,24,40,.06);
  --display: var(--font-sans);
  --body: var(--font-sans);
  --map-tone: #8c7c62; --partners: #a08d70; --parent-line: #94866f;
  --canvas: color-mix(in srgb, var(--card) 82%, var(--border));
  --grid-line: color-mix(in srgb, var(--map-tone) 10%, transparent);
  --sans: var(--body);
  --round: 10px; --round-lg: 16px;
  background: var(--page); font-family: var(--body);
}
.family-explorer[data-theme=heritage] {
  --shadow: 0 1px 0 rgba(120,90,40,.06), 0 2px 6px rgba(120,90,40,.08);
  --display: var(--font-display);
}
.family-explorer .mast { background: var(--card); border-bottom: 1px solid var(--border); color: var(--brand); }
.mast-inner { height: 64px; }
.brand { color: var(--brand); }
.brand { --logo-width: 8rem; }
.archive-badge { --logo-width: .6rem; }
.family-explorer .main-nav button { color: var(--secondary); border: 0; border-radius: 9px; }
.family-explorer .main-nav button:hover { background: var(--hover); }
.family-explorer .main-nav button[aria-current] { color: var(--brand); background: var(--soft); }
.theme-choice { display: flex; align-items: center; height: 32px; position: relative; border-radius: 20px; border: 1px solid var(--border); padding-inline: 10px; gap: 6px; color: var(--secondary); background: var(--card); }
.theme-choice select { appearance: none; border: 0; background: transparent; font: 600 12px var(--body); color: inherit; width: 100%; padding: 0 19px 0 27px; height: 100%; }
.theme-choice { padding-inline: 0; }
.theme-choice > .ico, .theme-swatch { position: absolute; pointer-events: none; }
.theme-choice > .ico { right: 6px; }
.theme-swatch { left: 10px; width: 12px; height: 12px; border-radius: 50%; background: linear-gradient(90deg,var(--brand) 50%,var(--soft) 50%); box-shadow: inset 0 0 0 1px var(--strong-border); }
.family-explorer[data-view=linked] .hero { padding: 22px 0 19px; }
.family-explorer .lead { font-size: 10px; color: var(--deep); letter-spacing: 1.65px; }
.family-explorer .lead:before { width: 20px; height: 2px; border-radius: 2px; background: var(--accent); }
.family-explorer .hero h1 { font: 680 clamp(30px, 3.1vw, 49px)/1.07 var(--display); letter-spacing: -.05em; color: var(--brand); margin-block: 5px; }
.family-explorer[data-theme=heritage] .hero h1 { font-weight: 500; }
.family-explorer .hero p { color: var(--secondary); font-size: 14px; }
.family-explorer[data-view=linked] .stats { background: var(--inset); border-color: var(--border); border-radius: var(--round-lg); padding-block: 14px; }
.family-explorer[data-view=linked] .stat strong { font: 650 26px/1 var(--display); letter-spacing: -1px; color: var(--brand); }
.family-explorer[data-view=linked] .stat .ico { color: var(--quiet); }
.family-explorer[data-view=linked] .stat > span { color: var(--secondary); }
.family-explorer[data-view=linked] .toolbar { padding-top: 14px; }
.family-explorer[data-view=linked] .segmented { background: var(--inset); border-color: var(--border); border-radius: 12px; }
.family-explorer[data-view=linked] .segmented button { border-radius: 9px; color: var(--secondary); }
.family-explorer[data-view=linked] .segmented button[aria-pressed=true] { background: var(--brand); color: var(--card); border-color: var(--brand); }
.family-explorer[data-view=linked] :is(.icon-btn,.searchbox,.select-wrap,.text-button) { border-color: var(--border); border-radius: 9px; color: var(--secondary); background: var(--card); }
.family-explorer[data-view=linked] .searchbox input::placeholder { color: var(--quiet); }
.family-explorer[data-view=linked] .context-line { padding: 10px 1px; }
.family-explorer[data-view=linked] .panel { border-radius: var(--round-lg); box-shadow: var(--shadow); }
.family-explorer[data-view=linked] .map-panel h2 { color: var(--brand); font: 650 21px/1.2 var(--display); letter-spacing: -.035em; }
.family-explorer[data-view=linked] .eyebrow, .family-explorer[data-view=linked] .foot-inner { color: var(--quiet); }
.tree-head,.canvas-actions,.tree-title,.bond-legend,.bond-legend span,.canvas-foot,.canvas-foot > *,.canvas-foot button,.legend-switch,.tree-head .zoom-tools button { display: flex; align-items: center; }
.tree-head { gap: 14px; justify-content: space-between; padding: 14px 20px 10px; }
.tree-title,.canvas-actions { gap: 10px; }
.tree-symbol { display: grid; place-items: center; width: 33px; height: 33px; border-radius: 10px; background: var(--soft); color: var(--deep); }
.tree-head h2 { font: 680 21px/1.15 var(--display); margin: 0; letter-spacing: -.7px; color: var(--brand); }
.tree-edit-bar { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px; padding: 10px 0 0; }
.tree-edit-bar .segmented { background: var(--inset); border-color: var(--border); border-radius: 11px; }
.tree-edit-bar .segmented button { min-height: 32px; padding: 5px 9px; font-size: 12px; }
.tree-edit-bar .segmented button[aria-pressed=true] { background: var(--brand); color: var(--card); border-color: var(--brand); }
.legend-switch,.tree-head .zoom-tools { height: 31px; background: var(--card); border: 1px solid var(--border); border-radius: 8px; color: var(--secondary); }
.legend-switch { gap: 6px; padding: 0 9px; font: 550 12px var(--body); }
.legend-switch[aria-expanded=false] > .ico:last-child { transform: rotate(-90deg); }
.tree-head .zoom-tools button { gap: 4px; justify-content: center; padding: 0 9px; color: var(--secondary); border-color: var(--border); }
.bond-legend { gap: 7px 20px; flex-wrap: wrap; padding: 0 20px 12px; }
.bond-legend span { gap: 6px; color: var(--secondary); font-size: 11px; }
.bond-legend i { width: 20px; height: 2px; display: inline-block; background: var(--parent-line); }
.bond-legend .key-partner { height: 4px; background: transparent; border-block: 1px solid var(--partners); }
.bond-legend .key-lineage { background: var(--accent); }
.bond-legend .key-self { width: 11px; height: 11px; border: 2px solid var(--deep); border-radius: 50%; background: var(--soft); }
.bond-legend .key-adopted { background: none; height: 0; border-top: 2px dashed var(--deep); }
.bond-legend .key-maternal { background: repeating-linear-gradient(90deg,var(--partners) 0 7px, transparent 7px 10px,var(--partners) 10px 12px,transparent 12px 15px); }
.tree-body { position: relative; display: flex; min-width: 0; isolation: isolate; overflow: hidden; height: clamp(448px, 52vh, 670px); border-block: 1px solid var(--border); background: var(--canvas); }
.solo .tree-body { height: clamp(510px, 60vh, 760px); }
.track-rail { flex: 0 0 clamp(86px, 7vw, 112px); position: relative; border-right: 1px solid var(--border); background: var(--card); overflow: hidden; }
.track-label { position: absolute; transform: translateY(-50%); width: 100%; padding-inline: 12px; color: var(--secondary); }
.track-label small { display: block; font: 680 10px/1.25 var(--body); letter-spacing: 1.4px; color: var(--quiet); }
.track-label strong { display: block; font: 620 11px/1.25 var(--body); margin-top: 4px; overflow-wrap: anywhere; }
.viewer-track strong { color: var(--brand); }
.compact-labels .track-label strong { display: none; }
.tree-viewport { position: relative; flex: 1; overflow: hidden; min-width: 0; cursor: grab; touch-action: none; user-select: none; }
.tree-viewport::before { content: ''; position: absolute; inset: 0; background: center / cover no-repeat url("/images/family-explorer/world-watermark.webp"); opacity: .09; pointer-events: none; }
.tree-viewport::after { content: ''; position: absolute; inset: 0; z-index: -1;
  background-image: linear-gradient(var(--grid-line) 1px, transparent 1px), linear-gradient(90deg,var(--grid-line) 1px,transparent 1px);
  background-size: 24px 24px; pointer-events: none; }
.tree-viewport:active { cursor: grabbing; }
.tree-viewport:focus-visible { outline: 2px solid var(--deep); outline-offset: -3px; }
.tree-world { position: absolute; left: 0; top: 0; transform-origin: 0 0; }
.track-guide { position: absolute; height: 0; left: -100vw; right: -100vw; pointer-events: none; border-top: 1px solid var(--grid-line); }
.bond-layer { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; pointer-events: none; }
.bond-layer path { stroke: var(--parent-line); stroke-width: 1.45; fill: none; stroke-linecap: round; stroke-linejoin: miter; vector-effect: non-scaling-stroke; }
.bond-layer path.partner { stroke: var(--partners); stroke-width: 3.1; }
.bond-layer path.traced { stroke: var(--accent); stroke-width: 2.5; }
.bond-layer path.partner.traced { stroke-width: 3.7; }
.bond-layer path.adopted { stroke: var(--deep); stroke-dasharray: 12 8; }
.bond-layer path.maternal-name { stroke-dasharray: 13 6 2 6; }
.bond-layer path.partner-stripe { stroke: var(--canvas); stroke-width: 1.15; }
.bond-layer path.connection-hit { stroke: transparent; stroke-width: 12; pointer-events: stroke; cursor: pointer; }
.bond-layer g:has(> .connection-hit:hover) > path:not(.connection-hit, .partner-stripe) { stroke: var(--accent); }
.bond-layer path.legal-edge { stroke-dasharray: 10 5; stroke: #73538e; }
.bond-layer path.care-edge { stroke-dasharray: 2 5; stroke: #36716b; }
.bond-layer path.cultural-edge { stroke-dasharray: 2 4 8 4; stroke: #556d49; }
.bond-layer path.gestational-edge { stroke-dasharray: 11 5 2 5; stroke: #92581e; }
.bond-layer path.research-edge { stroke-dasharray: 5 5; stroke: #9c681a; }
.bond-layer path.past-partner { stroke-dasharray: 5 5; stroke-width: 1.7; }
.bond-layer path.traced:not(.partner-stripe) { stroke: var(--accent); }
.bond-legend :is(.key-legal,.key-care,.key-cultural,.key-gestational,.key-research) { background: none; border-top: 2px dashed; }
.bond-legend .key-legal { color: #73538e; }
.bond-legend .key-care { color: #36716b; border-top-style: dotted; }
.bond-legend .key-cultural { color: #556d49; }
.bond-legend .key-gestational, .bond-legend .key-research { color: #92581e; }
.connection-tools { display: flex; align-items: center; flex-wrap: wrap; gap: 7px 12px; margin-top: 10px; }
.connection-date, .connection-check { display: flex; align-items: center; gap: 6px; font-size: 12px; color: var(--secondary); }
.connection-date input, .connection-choice select { border: 1px solid var(--portal-border); border-radius: 8px; padding: 5px 8px; background: var(--portal-panel); color: var(--portal-ink); }
.connection-check input { accent-color: var(--brand); }
.connection-choice { display: grid; gap: 5px; font-size: 12px; min-width: 0; }
.connection-choice select { width: 100%; }
.connection-back { width: fit-content; color: var(--brand); font-size: 12px; text-decoration: underline; }
.sibling-selection { position: absolute; z-index: 2; top: 9px; left: 10px; margin: 0; max-width: calc(100% - 20px); padding: 5px 9px;
  border: 1px solid var(--border); border-radius: 8px; background: var(--card); color: var(--brand);
  font-size: 11px; font-weight: 650; pointer-events: none; }
.sibling-selection i { display: inline-block; width: 6px; height: 6px; margin-inline-end: 5px; border-radius: 50%; background: var(--accent); }
.relative-actions { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px; padding: 8px 12px; border-bottom: 1px solid var(--border); }
.tree-add-button { display: inline-flex; align-items: center; gap: 4px; min-height: 33px; padding: 4px 9px; border: 1px solid var(--border);
  border-radius: 8px; background: var(--card); color: var(--deep); font-size: 12px; font-weight: 650; }
.tree-add-button:hover, .tree-add-button:focus-visible { background: var(--soft); }
.google-earth-places { padding: 12px 14px; border-top: 1px solid var(--border); }
.google-earth-places h3 { margin: 0 0 8px; color: var(--brand); font-size: 13px; font-weight: 650; }
.google-earth-places ul { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 210px), 1fr));
  max-height: 245px; gap: 8px; overflow: auto; }
.google-earth-places li { min-width: 0; padding: 8px; border: 1px solid var(--border); border-radius: 9px; }
.google-place-action { min-height: 32px; color: var(--brand); font-size: 12px; font-weight: 650; text-decoration: underline; }
.person-node { position: absolute; transform: translate(-50%, calc(var(--avatar-size) / -2)); border: 0; padding: 0; width: 142px; background: transparent; min-height: var(--avatar-size); display: flex; flex-direction: column; align-items: center; color: var(--text); line-height: 1; cursor: pointer; touch-action: none; }
.person-node:focus-visible { outline: none; }
.avatar-disc { position: relative; display: grid; place-items: center; width: var(--avatar-size); height: var(--avatar-size); border: 2px solid var(--rim); border-radius: 50%; color: var(--fg); background: var(--fill); box-shadow: 0 0 0 3px var(--canvas), inset 0 0 0 4px color-mix(in srgb,var(--card) 58%,transparent); font: 690 28px/1 var(--display); letter-spacing: -1px; }
.tone-0 { --fill: #F1DCCA; --fg: #733B20; --rim: #CAA88F; }
.tone-1 { --fill: #e5ebd9; --fg: #465837; --rim: #adb99a; }
.tone-2 { --fill: #E4E6F0; --fg: #454F77; --rim: #ADB4D1; }
.tone-3 { --fill: #F8EAC3; --fg: #74571F; --rim: #D7BD83; }
.tone-4 { --fill: #EBDCE8; --fg: #68445F; --rim: #CAA7C1; }
.tone-5 { --fill: #dceae4; --fg: #37594e; --rim: #9ab6a9; }
.tone-6 { --fill: #F1DAD4; --fg: #793F33; --rim: #CEA99D; }
.tone-7 { --fill: #E0E8EE; --fg: #3C5970; --rim: #A7BBCB; }
.tone-8 { --fill: #E8E0D2; --fg: #604D33; --rim: #BFAB8F; }
.person-node.self .avatar-disc { outline: 3px solid var(--deep); outline-offset: 5px; }
.person-node.selected .avatar-disc { color: var(--card); background: var(--brand); border-color: var(--brand); box-shadow: 0 0 0 4px var(--canvas), inset 0 0 0 3px color-mix(in srgb,var(--card) 16%,transparent); }
.person-node:focus-visible .avatar-disc,.person-node:hover:not(:disabled) .avatar-disc { outline: 4px solid var(--accent); outline-offset: 5px; }
.person-node:disabled { opacity: .24; }
.self-mark { position: absolute; display: grid; place-items: center; bottom: -5px; right: -4px; border-radius: 50%; height: 23px; width: 23px; border: 2px solid var(--card); color: white; background: var(--deep); }
.person-label,.person-years { position: relative; max-width: 100%; padding: 1px 3px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; text-shadow: 0 0 5px var(--canvas); }
.person-label { margin-top: 10px; font: 690 var(--label-size)/1.14 var(--body); letter-spacing: -.025em; }
.person-years { font: 450 var(--date-size)/1.12 var(--body); color: var(--secondary); }
.hide-captions :is(.person-label, .person-years) { display: none; }
.person-node.sibling-selected .avatar-disc { outline: 3px solid var(--accent); outline-offset: 5px; }
.person-node.sibling-selected:focus-visible .avatar-disc { outline: 4px solid var(--accent); outline-offset: 7px; }
.person-node.selected .person-label, .person-node.sibling-selected .person-label { color: var(--deep); }
.canvas-foot { padding: 7px 18px; justify-content: space-between; gap: 10px; color: var(--quiet); font-size: 11px; border-bottom: 1px solid var(--border); }
.canvas-foot > *,.canvas-foot button { gap: 7px; }
.canvas-foot i { font-style: normal; }
.canvas-foot button { color: var(--brand); padding: 4px 7px; border-radius: 7px; font-size: 12px; font-weight: 600; }
.canvas-foot output { font-variant-numeric: tabular-nums; border-right: 1px solid var(--border); padding-right: 9px; }
.structure .lineage { display: flex; align-items: center; gap: 14px; padding: 12px 20px; }
.structure .crumbs { margin: 0; flex-wrap: wrap; color: var(--quiet); }
.structure .crumbs button { color: var(--secondary); }
.structure .crumbs .last { color: var(--deep); background: var(--soft); padding: 3px 8px; border-radius: 12px; }
.family-explorer[data-view=linked] .profile-ribbon { background: var(--inset); border-radius: var(--round-lg); border-color: var(--border); margin-top: 12px; padding-block: 10px; }
.family-explorer[data-view=linked] .round-avatar { background: var(--fill); color: var(--fg); border-color: var(--rim); font: 650 14px var(--display); }
.family-explorer[data-view=linked] .selected-name strong { font: 650 17px/1.2 var(--display); color: var(--brand); }
.family-explorer[data-view=linked] .ribbon-fact { color: var(--secondary); border-color: var(--border); }
.family-explorer[data-view=linked] .place-card,.family-explorer[data-view=linked] .place-count,.family-explorer[data-view=linked] .place-icon { color: var(--brand); }
.family-explorer[data-view=linked] .place-icon { background: var(--soft); border-color: var(--border); }
.family-explorer[data-view=linked] .globe-tools .icon-btn { background: var(--globe-control); color: white; border-color: var(--globe-border); }
@container family-explorer (max-width:820px) {
  .mast-inner { height: auto; }
  .track-rail { flex-basis: 76px; }
  .track-label { padding-inline: 6px; }
  .tree-head { padding-inline: 12px; }
  .structure .lineage,.bond-legend { padding-inline: 12px; }
  .bond-legend { gap: 6px 12px; }
  .tree-body,.solo .tree-body { height: 480px; }
}
@container family-explorer (max-width:540px) {
  .mast-inner { flex-wrap: wrap; gap: 6px; }
  .mast-inner .main-nav { order: 3; width: 100%; }
  .brand > span:last-child { font-size: 20px; }
  .theme-choice { margin-left: auto; }
  .tree-title,.canvas-actions { gap: 5px; }
  .tree-symbol { width: 27px; height: 27px; }
  .tree-head h2 { font-size: 17px; }
  .structure .lineage { display: block; }
  .structure .crumbs { margin-top: 4px; }
  .canvas-foot { padding-inline: 9px; }
  .track-rail { flex-basis: 65px; }
}
.tree-workspace { min-width: 0; }
.tree-workspace.expanded { display: grid; grid-template-columns: minmax(0,1fr) clamp(210px,18vw,290px); }
.tree-inspector { display: flex; flex-direction: column; align-items: flex-start; padding: 22px clamp(14px,1.6vw,26px); border-block: 1px solid var(--border); border-left: 1px solid var(--border); background: var(--card); min-width: 0; }
.mobile-connections { display: none; }
.tree-inspector .eyebrow { font-size: 9px; letter-spacing: 1.3px; }
.inspector-avatar { width: 58px; height: 58px; margin: 18px 0 12px; display: grid; place-items: center; border-radius: 50%; background: var(--fill); color: var(--fg); border: 1px solid var(--rim); box-shadow: inset 0 0 0 3px var(--card), inset 0 0 0 4px var(--rim); font: 650 23px var(--display); }
.tree-inspector h3 { margin: 0 0 6px; font: 650 clamp(21px,1.55vw,27px)/1.16 var(--display); letter-spacing: -.045em; color: var(--brand); }
.inspector-gen { border-radius: 20px; padding: 3px 8px; font-size: 11px; font-weight: 550; color: var(--deep); background: var(--soft); }
.record-facts { border-block: 1px solid var(--border); padding-block: 14px; width: 100%; margin: 16px 0 0; }
.record-facts div + div { margin-top: 10px; }
.record-facts dt { display: flex; align-items: center; gap: 6px; color: var(--quiet); font-size: 11px; }
.record-facts dd { margin: 2px 0 0 21px; font-size: 13px; font-weight: 580; }
.record-family { margin-top: 14px; }
.record-family button { padding: 4px 0; display: flex; align-items: center; gap: 6px; color: var(--brand); font-size: 13px; font-weight: 550; }
.record-primary { margin-top: auto; padding: 8px 12px; align-self: stretch; display: flex; justify-content: center; align-items: center; gap: 7px; color: var(--card); background: var(--brand); border-radius: var(--round); font: 600 12px var(--body); }
.record-family + .record-primary { margin-top: 16px; }
@container family-explorer (max-width:1024px) {
  .tree-workspace.expanded { grid-template-columns: minmax(0,1fr) 195px; }
}
@container family-explorer (max-width:820px) {
  .tree-workspace.expanded { display: block; }
  .tree-inspector { display: grid; grid-template-columns: auto 1fr auto; align-items: center; gap: 6px 10px; padding: 10px 14px; border-left: 0; border-top: 0; }
  .tree-inspector.inspects-connection { display: flex; flex-direction: column; align-items: stretch; }
  .tree-inspector.inspects-connection > .eyebrow { display: block; }
  .tree-inspector > :is(.eyebrow, .record-family, dl, .inspector-gen) { display: none; }
  .tree-inspector .mobile-connections { display: inline-flex; grid-column: 2 / -1; justify-self: start;
    min-height: 36px; align-items: center; color: var(--brand); font-size: 13px; font-weight: 600; text-decoration: underline; }
  .inspector-avatar { margin: 0; width: 38px; height: 38px; font-size: 15px; }
  .tree-inspector h3 { margin: 0; font-size: 17px; }
  .tree-inspector .record-primary { margin: 0; align-self: center; }
}
.family-explorer[data-view=linked] .map-panel .panel-top { padding: 14px 20px 12px; }
.family-explorer[data-view=linked] .map-panel {
  --globe-text: #dce9df; --globe-control: #173735; --globe-border: #456760;
  --globe-pin: #ecf0da; --globe-history: #355b50; --globe-selected: #f1d08d;
}
.earth-title { display: flex; align-items: center; gap: 10px; }
.family-explorer[data-view=linked] .earth-title h2 { margin: 0; }
.family-explorer[data-view=linked] .map-panel .globe-stage { border-radius: var(--round); background: radial-gradient(ellipse at 50% 41%, #1c4145 0, #123337 61%, #0a2427 100%); }
.family-explorer[data-view=linked] .globe-stage::before { background-image: radial-gradient(#91a78b55 .55px, transparent .9px); }
.family-explorer[data-view=linked] .globe-stage::after { border-color: #b6c7a52b; }
.earth-key { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 14px; margin-inline: 15px; padding: 10px 0 9px; color: var(--secondary); }
.earth-key span { display: inline-flex; align-items: center; gap: 5px; font-size: 11px; }
.earth-key i { width: 10px; height: 10px; background: var(--globe-pin); border: 1px solid var(--globe-border); border-radius: 50%; }
.earth-key .past { background: var(--globe-history); border: 1px dashed var(--globe-pin); box-shadow: 0 0 0 1px var(--globe-border); }
.earth-key small { font-size: 10px; color: var(--quiet); }
.map-notes { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 4px 10px; padding: 0 15px 10px; color: var(--secondary); font-size: 11px; }
.map-notes a { text-decoration: underline; margin-inline-start: auto; }
.map-panel .place-card { border-top: 1px solid var(--border); }
.linked-grid.earth-layout { grid-template-columns: minmax(0,1fr) minmax(245px,.31fr); }
.earth-layout .map-panel .globe-stage { min-height: clamp(410px, 49vh, 640px); }
.earth-layout .earth-key { gap: 8px 20px; padding-block: 12px; }
.earth-detail { padding: 22px clamp(18px,1.7vw,28px); }
.earth-detail h2 { margin: 22px 0 3px; font: 660 clamp(32px,3vw,48px)/1.04 var(--display); letter-spacing: -.05em; color: var(--brand); }
.earth-detail > p { color: var(--secondary); font-size: 15px; }
.earth-detail .coord { color: var(--quiet); font: 500 12px/1.4 var(--body); }
.earth-detail .record-summary { border-color: var(--border); margin: 20px 0; padding-block: 12px; }
.earth-detail .record-summary strong { font: 650 30px/1.2 var(--display); color: var(--brand); }
.earth-detail .record-summary span,.earth-detail .person-row small,.earth-detail .person-row > svg { color: var(--secondary); }
.earth-detail .person-row { color: var(--text); border-color: var(--border); }
.earth-detail .person-row:hover { background: var(--inset); }
.earth-detail .person-row strong,.earth-detail .person-row small { display: block; }
.earth-detail .person-row small { margin-top: 3px; font: 450 11px/1.3 var(--body); }
.earth-detail .person-row .mini-avatar { background: var(--tint); color: var(--bc); border-color: var(--strong-border); }
.earth-detail .place-people { margin-bottom: 18px; }
.earth-detail .atlas-detail-btn { background: var(--brand); color: var(--card); border-color: var(--brand); border-radius: var(--round); padding: 9px 10px; }
@container family-explorer (max-width:820px) {
  .linked-grid.earth-layout { grid-template-columns: 1fr; }
  .earth-detail { padding: 16px; }
  .earth-detail h2 { margin-top: 10px; }
}

/* Inter font license is in public/images/family-explorer/Inter-OFL.txt. */
@font-face {
  font-family:MohlareExplorerSans;
  src:url("/images/family-explorer/inter.woff2") format("woff2");
  font-weight:100 900;
  font-display:swap;
}

.avatar-image {
  width: 74%;
  height: 74%;
  object-fit: contain;
  border-radius: 50%;
}
.record-family .unrecorded,
.member-residence {
  color: var(--secondary);
  font-size: 11px;
}
.member-residence {
  display: block;
  margin-top: 2px;
}
.record-bio { margin-top: 12px; }
.family-explorer .mini-avatar { background: var(--fill, var(--soft, var(--surface))); color: var(--fg, var(--brand, var(--ink))); }
.register-list td button { display: flex; align-items: center; gap: 8px; padding: 3px 0; text-align: left; }
.gen-select strong, .gen-select small { display: block; text-align: left; }
.tree-inspector { max-height: clamp(510px, 60vh, 760px); overflow-y: auto; }
.tree-inspector .record-primary { flex-shrink: 0; }
.family-explorer .brand { text-decoration: none; }
@container family-explorer (max-width:820px) {
  .tree-inspector { max-height: none; }
}
</style>
