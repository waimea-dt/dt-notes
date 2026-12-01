/**
 * p-np-core.js - Shared data and helpers for the P vs NP plugins (p-np, p-np-problems, p-np-verify)
 *
 * Exposes window.PNPCore:
 *   PROBLEMS, SVG_ICONS                  - complexity classes: their problems, icons, Venn marker positions
 *   problemSetsBy(orderKey)              - the classes sorted by a key ('tabOrder', 'legendOrder')
 *   categoryDescription(set, collapse)   - a class's description, standard or P = NP view
 *   renderHeader(config, title, subtitle, controls) - shared plugin header element, controls on the right
 */

(function () {
    const SVG_ICONS = {
        status: {
            check: '<svg class="no-zoom" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
            warning: '<svg class="no-zoom" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>'
        },
        problem: {
            linearSearch: '<svg class="no-zoom" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m13.5 8.5-5 5"/><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>',
            binarySearch: '<svg class="no-zoom" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m13 13.5 2-2.5-2-2.5"/><path d="m21 21-4.3-4.3"/><path d="M9 8.5 7 11l2 2.5"/><circle cx="11" cy="11" r="8"/></svg>',
            sorting: '<svg class="no-zoom" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m3 16 4 4 4-4"/><path d="M7 20V4"/><path d="M20 8h-5"/><path d="M15 10V6.5a2.5 2.5 0 0 1 5 0V10"/><path d="M15 14h5l-5 6h5"/></svg>',
            palindrome: '<svg class="no-zoom" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m16 3 4 4-4 4"/><path d="M20 7H4"/><path d="m8 21-4-4 4-4"/><path d="M4 17h16"/></svg>',
            shortestPath: '<svg class="no-zoom" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="19" r="3"/><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"/><circle cx="18" cy="5" r="3"/></svg>',
            matrixMultiplication: '<svg class="no-zoom" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/></svg>',
            factorisation: '<svg class="no-zoom" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><line x1="8" x2="16" y1="12" y2="12"/><line x1="12" x2="12" y1="16" y2="16"/><line x1="12" x2="12" y1="8" y2="8"/></svg>',
            knapsack: '<svg class="no-zoom" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><path d="M8 10h8"/><path d="M8 18h8"/><path d="M8 22v-6a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v6"/><path d="M9 6V4a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"/></svg>',
            binPacking: '<svg class="no-zoom" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z"/><path d="M12 22V12"/><polyline points="3.29 7 12 12 20.71 7"/><path d="m7.5 4.27 9 5.15"/></svg>',
            graphColouring: '<svg class="no-zoom" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z"/><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/></svg>',
            discreteLog: '<svg class="no-zoom" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="16" height="20" x="4" y="2" rx="2"/><line x1="8" x2="16" y1="6" y2="6"/><line x1="16" x2="16" y1="14" y2="18"/><path d="M16 10h.01"/><path d="M12 10h.01"/><path d="M8 10h.01"/><path d="M12 14h.01"/><path d="M8 14h.01"/><path d="M12 18h.01"/><path d="M8 18h.01"/></svg>',
            sudoku: '<svg class="no-zoom" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M3 9h18"/><path d="M3 15h18"/><path d="M9 3v18"/><path d="M15 3v18"/></svg>',
            travellingSalesman: '<svg class="no-zoom" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 6v5a1 1 0 0 0 1 1h6.102a1 1 0 0 1 .712.298l.898.91a1 1 0 0 1 .288.702V17a1 1 0 0 1-1 1h-3"/><path d="M5 18H3a1 1 0 0 1-1-1V8a2 2 0 0 1 2-2h12c1.1 0 2.1.8 2.4 1.8l1.176 4.2"/><path d="M9 18h5"/><circle cx="16" cy="18" r="2"/><circle cx="7" cy="18" r="2"/></svg>'
        },
        ui: {
            solving: '<svg class="no-zoom" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" de-calculator"><rect width="16" height="20" x="4" y="2" rx="2"/><line x1="8" x2="16" y1="6" y2="6"/><line x1="16" x2="16" y1="14" y2="18"/><path d="M16 10h.01"/><path d="M12 10h.01"/><path d="M8 10h.01"/><path d="M12 14h.01"/><path d="M8 14h.01"/><path d="M12 18h.01"/><path d="M8 18h.01"/></svg>',
            verifying: '<svg class="no-zoom" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" N lucide-square-check-big"><path d="M21 10.656V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h12.344"/><path d="m9 11 3 3L22 4"/></svg>'
        }
    }

    const PROBLEMS = {
        p: {
            shortName: "P",
            fullName: "P - Polynomial Time",
            class: "p",
            description: {
                standard: "<strong>Easy to solve</strong>, and part of NP, so <strong>easy to verify</strong>",
                collapse: "If P = NP, this is now <em>identical</em> to NP, so both <strong>easy to solve</strong> and <strong>easy to verify</strong>"
            },
            tabLabel: 'P Problems',
            tabOrder: 1,
            legendOrder: 1,
            defaultProblemId: 'linear-search',
            verify: {
                solvingClass: 'pnp-solving-poly',
                solvingNote: `${SVG_ICONS.status.check} <strong>Polynomial time</strong> solution - easy for large N`,
                verifyClass: 'pnp-verify-poly',
                verifyNote: `${SVG_ICONS.status.check} <strong>Polynomial time</strong> verification - always fast`
            },
            problems: [
                {
                    id: 'linear-search',
                    name: 'Linear Search',
                    description: 'Scan list of N items from start until target is found',
                    solveTime: 'O(N)',
                    verifyTime: 'O(1)',
                    example: 'Finding a name in an unsorted list',
                    icon: SVG_ICONS.problem.linearSearch,
                    marker: {
                        standard: { x: 185, y: 465 },
                        collapse: { x: 100, y: 370 }
                    }
                },
                {
                    id: 'binary-search',
                    name: 'Binary Search',
                    description: 'Find an item in a sorted list of N items',
                    solveTime: 'O(log N)',
                    verifyTime: 'O(1)',
                    example: 'Searching in phone book',
                    icon: SVG_ICONS.problem.binarySearch,
                    marker: {
                        standard: { x: 250, y: 430 },
                        collapse: { x: 100, y: 450 }
                    }
                },
                {
                    id: 'sorting',
                    name: 'Sorting',
                    description: 'Sort a list of N items',
                    solveTime: 'O(N log N)',
                    verifyTime: 'O(N)',
                    example: 'Merge Sort, Quick Sort',
                    icon: SVG_ICONS.problem.sorting,
                    marker: {
                        standard: { x: 315, y: 465 },
                        collapse: { x: 360, y: 520 }
                    }
                },
                {
                    id: 'palindrome',
                    name: 'Palindrome Check',
                    description: 'Check if string of length N reads same forwards and backwards',
                    solveTime: 'O(N)',
                    verifyTime: 'O(N)',
                    example: 'racecar, level',
                    icon: SVG_ICONS.problem.palindrome,
                    marker: {
                        standard: { x: 185, y: 535 },
                        collapse: { x: 140, y: 520 }
                    }
                },
                {
                    id: 'shortest-path',
                    name: 'Shortest Path',
                    description: 'Find shortest route between two nodes in a graph of N nodes',
                    solveTime: 'O(N<sup>2</sup>)',
                    verifyTime: 'O(N)',
                    example: 'Dijkstra\'s Algorithm',
                    icon: SVG_ICONS.problem.shortestPath,
                    marker: {
                        standard: { x: 250, y: 570 },
                        collapse: { x: 210, y: 555 }
                    }
                },
                {
                    id: 'matrix-mult',
                    name: 'Matrix Multiplication',
                    description: 'Multiply two n×n matrices',
                    solveTime: 'O(N<sup>3</sup>)',
                    verifyTime: 'O(N<sup>2</sup>)',
                    example: 'Graphics transformations',
                    icon: SVG_ICONS.problem.matrixMultiplication,
                    marker: {
                        standard: { x: 315, y: 535 },
                        collapse: { x: 290, y: 555 }
                    }
                },
            ],
        },
        np: {
            shortName: "NP",
            fullName: "NP - Non-deterministic Polynomial Time",
            class: "np",
            description: {
                standard: "<strong>Easy to verify</strong>",
                collapse: "If P = NP, this is now <em>identical</em> to P, so both <strong>easy to verify</strong> and <strong>easy to solve</strong>"
            },
            tabLabel: 'NP Problems',
            tabOrder: 2,
            legendOrder: 2,
            verify: {
                solvingClass: 'pnp-solving-unknown',
                solvingNote: `${SVG_ICONS.status.warning} <strong>No known polynomial time</strong> solution`,
                verifyClass: 'pnp-verify-poly',
                verifyNote: `${SVG_ICONS.status.check} <strong>Polynomial time</strong> verification - always fast`
            },
            problems: [
                {
                    id: 'factoring',
                    name: 'Factorisation by Division',
                    description: 'Use division to find a non-trivial factor of number value n',
                    solveTime: 'O(√N)',
                    verifyTime: 'O(log N)',
                    example: 'Try 2, 3, 4... until a divisor is found',
                    icon: SVG_ICONS.problem.factorisation,
                    marker: {
                        standard: { x: 420, y: 430 },
                        collapse: { x: 400, y: 450 }
                    }
                },
                {
                    // TODO: placeholder coords/icon - fine-tune position once real icon is added
                    id: 'discrete-log',
                    name: 'Discrete Logarithm',
                    description: 'Find x given g<sup>x</sup> mod p, for a huge prime p',
                    solveTime: 'O(√N)',
                    verifyTime: 'O(log N)',
                    example: 'Diffie-Hellman key exchange',
                    icon: SVG_ICONS.problem.discreteLog,
                    marker: {
                        standard: { x: 420, y: 350 },
                        collapse: { x: 400, y: 370 }
                    }
                }
            ],
        },
        npc: {
            shortName: "NP-Complete",
            fullName: "NP-Complete - Hardest problems in NP",
            class: "npc",
            description: {
                standard: "<strong>Hard to solve</strong>, but part of NP, so <strong>easy to verify</strong>",
                collapse: "If P = NP, this category collapses since the 'Hardest to solve' are now <strong>easy to solve</strong>"
            },
            tabLabel: 'NP-Complete',
            tabOrder: 3,
            legendOrder: 3,
            verify: {
                solvingClass: 'pnp-solving-exp',
                solvingNote: `${SVG_ICONS.status.warning} <strong>Exponential time</strong> solution - intractable for large N`,
                verifyClass: 'pnp-verify-poly',
                verifyNote: `${SVG_ICONS.status.check} <strong>Polynomial time</strong> verification - always fast`
            },
            problems: [
                {
                    id: 'graph-colouring',
                    name: 'Graph Colouring',
                    description: 'Colour graph of N nodes so adjacent nodes differ',
                    solveTime: 'O(2<sup>N</sup>)',
                    verifyTime: 'O(N<sup>2</sup>)',
                    example: 'Timetable scheduling',
                    icon: SVG_ICONS.problem.graphColouring,
                    marker: {
                        standard: { x: 210, y: 305 },
                        collapse: { x: 210, y: 270 }
                    }
                },
                {
                    id: 'sudoku',
                    name: 'Sudoku',
                    description: 'Solving a N by N sudoku puzzle',
                    solveTime: 'O(N<sup>N<sup>2</sup></sup>)',
                    verifyTime: 'O(N<sup>2</sup>)',
                    example: 'Sudoku puzzle',
                    icon: SVG_ICONS.problem.sudoku,
                    marker: {
                        standard: { x: 290, y: 305 },
                        collapse: { x: 290, y: 270 }
                    }
                },
            ],
        },
        nph: {
            shortName: "NP-Hard",
            fullName: "NP-Hard - Hard problems",
            class: "nph",
            description: {
                standard: "<strong>Hard to solve</strong> and <strong>if outside of NP, hard to verify</strong>",
                collapse: "Problems outside of NP remain <strong>hard to solve</strong>, even if P = NP"
            },
            tabLabel: 'NP-Hard',
            tabOrder: 4,
            legendOrder: 4,
            verify: {
                solvingClass: 'pnp-solving-exp',
                solvingNote: `${SVG_ICONS.status.warning} <strong>Exponential time</strong> solution - intractable for large N`,
                verifyClass: 'pnp-verify-exp',
                verifyNote: `${SVG_ICONS.status.warning} <strong>No known polynomial time</strong> verification`
            },
            problems: [
                {
                    id: 'tsp-opt',
                    name: 'Travelling Salesperson - Optimal Route',
                    description: 'Find shortest route that visits every one of N cities',
                    solveTime: 'O(N!)',
                    verifyTime: 'O(N!)',
                    example: 'Delivery route optimization',
                    icon: SVG_ICONS.problem.travellingSalesman,
                    marker: {
                        standard: { x: 100, y: 100 },
                        collapse: { x: 100, y: 100 }
                    }
                },
                {
                    id: 'knapsack',
                    name: '0/1 Knapsack - Optimal Solution',
                    description: 'Select out of N items to maximize value within a limit',
                    solveTime: 'O(2<sup>N</sup>)',
                    verifyTime: 'O(2<sup>N</sup>)',
                    example: 'Cargo loading',
                    icon: SVG_ICONS.problem.knapsack,
                    marker: {
                        standard: { x: 400, y: 140 },
                        collapse: { x: 400, y: 140 }
                    }
                },
                {
                    id: 'bin-packing',
                    name: '1D Bin Packing - Optimal Solution',
                    description: 'Pack N items into minimum number of 1-dimensional bins',
                    solveTime: 'O(N<sup>N</sup>)',
                    verifyTime: 'O(N<sup>N</sup>)',
                    example: 'Shipping container allocation',
                    icon: SVG_ICONS.problem.binPacking,
                    marker: {
                        standard: { x: 410, y: 60 },
                        collapse: { x: 410, y: 60 }
                    }
                },
            ],
        },
    }

    function problemSetsBy(orderKey) {
        return Object.values(PROBLEMS)
            .sort((a, b) => (a[orderKey] || 0) - (b[orderKey] || 0))
    }

    function categoryDescription(problemSet, collapse = false) {
        const description = problemSet.description
        if (typeof description === 'string') {
            return description
        }
        return collapse ? description.collapse : description.standard
    }

    // Header from the element's header config; the controls element sits on the right
    function renderHeader(headerConfig, defaultTitle, defaultSubtitle, controls) {
        const title = headerConfig.title ?? defaultTitle
        const subtitle = headerConfig.subtitle !== null ? headerConfig.subtitle : (headerConfig.title !== null ? '' : defaultSubtitle)
        const holder = document.createElement('div')
        holder.innerHTML = window.DocsifyUtils.pluginHeader('pnp', title, subtitle, '<div class="pnp-header-controls"></div>')
        holder.querySelector('.pnp-header-controls').appendChild(controls)
        return holder.firstElementChild
    }

    window.PNPCore = { PROBLEMS, SVG_ICONS, problemSetsBy, categoryDescription, renderHeader }
})()
